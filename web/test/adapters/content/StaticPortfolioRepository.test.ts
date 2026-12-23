import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { StaticPortfolioRepository } from '../../../src/adapters/content/StaticPortfolioRepository.ts';
import { apps } from '../../../src/adapters/content/record/apps.ts';
import { experience } from '../../../src/adapters/content/record/experience.ts';
import { experiments } from '../../../src/adapters/content/record/experiments.ts';
import { platformStack } from '../../../src/adapters/content/record/platformStack.ts';
import { profile } from '../../../src/adapters/content/record/profile.ts';
import { skills } from '../../../src/adapters/content/record/skills.ts';
import { GetPortfolioOverview } from '../../../src/application/usecase/GetPortfolioOverview.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';

describe('StaticPortfolioRepository', () => {
    const repository = new StaticPortfolioRepository({ profile, experience, platformStack, apps, experiments, skills });

    it('maps the profile record', () => {
        const mapped = repository.profile();
        for (const field of ['name', 'jobTitle', 'email', 'github', 'linkedIn', 'employer', 'almaMater', 'locality', 'countryCode'] as const) {
            assert.equal(mapped[field], profile[field], field);
        }
        assert.deepEqual(mapped.expertise, profile.expertise);
        assert.deepEqual([mapped.timeZone.id, mapped.timeZone.name, mapped.timeZone.utcOffset], [profile.timeZone.id, profile.timeZone.name, profile.timeZone.utcOffset]);
        assert.equal(mapped.timeZone.offsetMinutes, 330);
    });

    it('maps every experience record, in order', () => {
        const roles = repository.roles();
        assert.deepEqual(roles.map(role => role.id), experience.map(record => record.id));
        experience.forEach((record, index) => {
            const role = roles[index];
            assert.ok(role, record.id);
            assert.deepEqual(
                [role.company, role.title, role.family.name, role.place, role.context, role.stack],
                [record.company, record.title, record.family, record.place, record.context, record.stack],
            );
            assert.equal(role.period.start.iso, record.start);
            assert.equal(role.period.end?.iso ?? null, record.end);
            assert.deepEqual([role.modules.total, role.modules.owned, role.modules.caption], [record.modules.total, record.modules.mine, record.modules.caption]);
            const figure = (value: { readonly value: string; readonly text: string; readonly label?: string | null } | null | undefined) =>
                value === null || value === undefined ? null : { value: value.value, text: value.text, label: value.label ?? null };
            assert.deepEqual(
                role.groups.map(group => ({ id: group.id, title: group.title, figure: figure(group.figure), points: [...group.points] })),
                (record.groups ?? []).map(group => ({ id: group.id, title: group.title, figure: figure(group.figure), points: [...(group.points ?? [])] })),
            );
            assert.deepEqual(role.points, record.points ?? []);
            assert.deepEqual(role.figures.map(figure), (record.figures ?? []).map(figure));
            assert.deepEqual(
                role.supporting.map(set => ({ label: set.label, figures: set.figures.map(figure) })),
                (record.supporting ?? []).map(set => ({ label: set.label ?? null, figures: set.figures.map(figure) })),
            );
            assert.deepEqual(role.links.map(link => ({ label: link.label, href: link.href })), record.links ?? []);
        });
    });

    it('maps the platform stack record', () => {
        const stack = repository.platformStack();
        assert.deepEqual(stack.features, platformStack.features);
        assert.deepEqual(stack.layers.map(layer => ({ id: layer.evidenceId, name: layer.name, proof: layer.proof, work: layer.work })), platformStack.layers);
        assert.deepEqual(stack.runtimes, platformStack.runtimes);
    });

    it('maps every app and experiment record, in order', () => {
        for (const [mapped, records] of [[repository.apps(), apps], [repository.experiments(), experiments]] as const) {
            assert.equal(mapped.length, records.length);
            records.forEach((record, index) => {
                const project = mapped[index];
                assert.ok(project, record.name);
                assert.deepEqual(
                    [project.id, project.name, project.icon, project.builtWith, project.description],
                    [record.id ?? null, record.name, record.icon ?? null, record.built ?? null, record.description],
                );
                assert.deepEqual(project.links.map(link => ({ label: link.label, href: link.href })), record.links);
                assert.deepEqual(project.screens.map(screen => ({ image: screen.image, description: screen.description })), record.screens ?? []);
            });
        }
    });

    it('maps every skill record, in order', () => {
        assert.deepEqual(repository.skills().map(skill => ({ area: skill.area, detail: skill.detail })), skills);
    });

    it('holds a consistent portfolio: every stack layer names an experience group', () => {
        const overview = new GetPortfolioOverview(repository).execute();
        const groupIds = overview.roles.flatMap(role => role.groups.map(group => group.id));
        for (const layer of overview.platformStack.layers) assert.ok(groupIds.includes(layer.evidenceId), layer.evidenceId);
    });

    it('serves the same frozen entities on every read', () => {
        assert.equal(repository.roles(), repository.roles());
        assert.ok(Object.isFrozen(repository.roles()) && Object.isFrozen(repository.apps()));
    });

    it('names the record that breaks an invariant', () => {
        const reversed = PortfolioFixture.flatRole({ start: '2022', end: '2020' });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ experience: [PortfolioFixture.groupedRole(), reversed] })), {
            name: 'RangeError',
            message: 'Experience record 2 ("globex"): A period cannot end (2020) before it starts (2022).',
        });
        const greedy = PortfolioFixture.flatRole({ modules: { total: 14, mine: 15, caption: 'Impossible' } });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ experience: [greedy] })), /^RangeError: Experience record 1 \("globex"\): Owned modules \(15\)/);
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ apps: [PortfolioFixture.app({ links: [] })] })), {
            message: 'App record 1 ("Gadget"): Project "Gadget" links must not be empty.',
        });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ profile: PortfolioFixture.profile({ email: 'nope' }) })), /^RangeError: Profile record: /);
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ skills: [PortfolioFixture.skill({ detail: '' })] })), /^RangeError: Skill record 1/);
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ platformStack: PortfolioFixture.platformStack({ runtimes: [] }) })), /^RangeError: Platform stack record: /);
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ experiments: [PortfolioFixture.experiment({ name: '' })] })), /^RangeError: Experiment record 1/);
        const sky = PortfolioFixture.flatRole({ family: 'sky' as 'pink' });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ experience: [sky] })), {
            message: 'Experience record 1 ("globex"): Role "globex" colour family must be one of cobalt, violet, emerald, pink, teal, magenta, not "sky".',
        });
        const colon = PortfolioFixture.flatRole({ figures: [{ value: '50,000', text: 'users, as follows:' }] });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ experience: [colon] })), /^RangeError: Experience record 1 \("globex"\): Figure "50,000" text/);
        const zone = PortfolioFixture.profile({ timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '5:30' } });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ profile: zone })), /^RangeError: Profile record: Time zone "Asia\/Kolkata" offset/);
        const screen = PortfolioFixture.app({ screens: [{ image: 'gadget.webp', description: 'A screen' }] });
        assert.throws(() => new StaticPortfolioRepository(PortfolioFixture.records({ apps: [screen] })), /^RangeError: App record 1 \("Gadget"\): Screenshot image/);
    });

    it('reads a role date to the month or the year, and a missing end as ongoing', () => {
        const fixture = new StaticPortfolioRepository(PortfolioFixture.records());
        const [current, past] = fixture.roles();
        assert.deepEqual([current?.period.start.precision, current?.period.end], ['month', null]);
        assert.deepEqual([past?.period.start.precision, past?.period.end?.precision], ['year', 'year']);
        assert.throws(
            () => new StaticPortfolioRepository(PortfolioFixture.records({ experience: [PortfolioFixture.flatRole({ start: 'Apr 2024' })] })),
            /is not a date in the form/,
        );
    });
});
