import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PortfolioOverview } from '../../../src/application/model/PortfolioOverview.ts';
import { StaticPortfolioRepository } from '../../../src/adapters/content/StaticPortfolioRepository.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';

class OverviewOf {
    /** An overview built from records, so each test can make one part inconsistent. */
    static records(overrides: Record<string, unknown> = {}): PortfolioOverview {
        const repository = new StaticPortfolioRepository(PortfolioFixture.records(overrides));
        return new PortfolioOverview({
            profile: repository.profile(),
            roles: repository.roles(),
            platformStack: repository.platformStack(),
            apps: repository.apps(),
            experiments: repository.experiments(),
            skills: repository.skills(),
        });
    }
}

describe('PortfolioOverview', () => {
    it('holds the profile, roles, platform stack, projects and skills in order', () => {
        const overview = OverviewOf.records();
        assert.equal(overview.profile.name, 'Ada Example');
        assert.deepEqual(overview.roles.map(role => role.id), ['acme', 'globex']);
        assert.deepEqual(overview.platformStack.layers.map(layer => layer.evidenceId), ['acme-release', 'acme-build']);
        assert.deepEqual(overview.apps.map(app => app.name), ['Gadget']);
        assert.deepEqual(overview.experiments.map(item => item.name), ['Widget']);
        assert.deepEqual(overview.skills.map(skill => skill.area), ['Languages']);
        assert.ok(Object.isFrozen(overview));
    });

    it('rejects a platform layer whose evidence is not an achievement group', () => {
        const platformStack = PortfolioFixture.platformStack({ layers: [{ id: 'acme-monitoring', name: 'Monitoring', proof: 'One interface', work: 'built' }] });
        assert.throws(() => OverviewOf.records({ platformStack }), {
            name: 'RangeError',
            message: 'Platform layer "Monitoring" points at "acme-monitoring", which no role\'s achievement group has as its id.',
        });
    });

    it('rejects a layer that points at a role rather than one of its groups', () => {
        const platformStack = PortfolioFixture.platformStack({ layers: [{ id: 'acme', name: 'Everything', proof: 'All of it', work: 'built' }] });
        assert.throws(() => OverviewOf.records({ platformStack }), /points at "acme"/);
    });

    it('rejects roles that share an id', () => {
        const experience = [PortfolioFixture.groupedRole(), PortfolioFixture.flatRole({ id: 'acme' })];
        assert.throws(() => OverviewOf.records({ experience }), { message: 'Role ids repeats "acme".' });
    });

    it('rejects achievement groups that share an id across roles', () => {
        const other = PortfolioFixture.groupedRole({ id: 'initech', family: 'violet', groups: [{ id: 'acme-build', title: 'Build', points: ['Another.'] }] });
        assert.throws(() => OverviewOf.records({ experience: [PortfolioFixture.groupedRole(), other] }), {
            message: 'Achievement group ids repeats "acme-build".',
        });
    });

    it('rejects two roles in one colour family: each employer owns its own', () => {
        const experience = [PortfolioFixture.groupedRole(), PortfolioFixture.flatRole({ family: 'cobalt' })];
        assert.throws(() => OverviewOf.records({ experience }), { message: 'Role colour families repeats "cobalt".' });
    });

    it('rejects apps that share an id and projects or skills that share a name', () => {
        assert.throws(() => OverviewOf.records({ apps: [PortfolioFixture.app(), PortfolioFixture.app({ name: 'Gadget 2' })] }), {
            message: 'App ids repeats "gadget".',
        });
        assert.throws(() => OverviewOf.records({ experiments: [PortfolioFixture.experiment({ name: 'Gadget' })] }), {
            message: 'Project names repeats "Gadget".',
        });
        assert.throws(() => OverviewOf.records({ skills: [PortfolioFixture.skill(), PortfolioFixture.skill({ detail: 'Again' })] }), {
            message: 'Skill areas repeats "Languages".',
        });
    });

    it('needs at least one role, but allows no projects or skills', () => {
        assert.throws(() => OverviewOf.records({ experience: [] }), /Roles must not be empty/);
        const overview = OverviewOf.records({
            apps: [],
            experiments: [],
            skills: [],
        });
        assert.deepEqual([overview.apps.length, overview.experiments.length, overview.skills.length], [0, 0, 0]);
    });
});
