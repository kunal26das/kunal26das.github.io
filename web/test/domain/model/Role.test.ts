import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AchievementGroup } from '../../../src/domain/model/AchievementGroup.ts';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { ColourFamily } from '../../../src/domain/model/ColourFamily.ts';
import { FigureSet } from '../../../src/domain/model/FigureSet.ts';
import { KeyFigure } from '../../../src/domain/model/KeyFigure.ts';
import { Link } from '../../../src/domain/model/Link.ts';
import { ModuleFootprint } from '../../../src/domain/model/ModuleFootprint.ts';
import { Period } from '../../../src/domain/model/Period.ts';
import { Role } from '../../../src/domain/model/Role.ts';

class RoleDetails {
    static of(overrides: Record<string, unknown> = {}): ConstructorParameters<typeof Role>[0] {
        return {
            id: 'licious',
            company: 'Licious',
            title: 'Senior Mobile Engineer',
            family: ColourFamily.COBALT,
            period: new Period(CalendarDate.parse('2024-04')),
            place: 'Bengaluru, hybrid',
            context: 'Fresh meat and seafood delivery.',
            modules: new ModuleFootprint(14, 13, '13 of the app’s 14 modules'),
            stack: ['Android', 'iOS', 'React Native'],
            ...overrides,
        } as ConstructorParameters<typeof Role>[0];
    }
}

describe('Role', () => {
    const build = new AchievementGroup('licious-build', 'Build and architecture', ['Authored every Gradle build script.'], new KeyFigure('1,679', 'files split into libraries.'));
    const release = new AchievementGroup('licious-release', 'Release engineering', ['Ran the release train.']);

    it('holds achievements in titled groups, in its employer’s colour family', () => {
        const role = new Role(RoleDetails.of({ groups: [build, release], links: [new Link('App Store', 'https://apps.apple.com/')] }));
        assert.ok(role.isGrouped);
        assert.equal(role.family, ColourFamily.COBALT);
        assert.deepEqual(role.groups.map(group => group.id), ['licious-build', 'licious-release']);
        assert.equal(role.groups[0]?.figure?.value, '1,679');
        assert.deepEqual(role.points, []);
        assert.deepEqual([role.figures, role.supporting], [[], []]);
        assert.deepEqual(role.stack, ['Android', 'iOS', 'React Native']);
        assert.equal(role.links[0]?.label, 'App Store');
        assert.equal(role.period.end, null);
        assert.equal(role.modules.owned, 13);
        assert.ok(Object.isFrozen(role) && Object.isFrozen(role.groups) && Object.isFrozen(role.points) && Object.isFrozen(role.stack));
    });

    it('holds achievements as points, with its primary figures and its supporting figures in sets', () => {
        const users = new KeyFigure('50,000', 'users in one month.');
        const languages = new FigureSet([new KeyFigure('12', 'Indian languages in the chat.'), new KeyFigure('7', 'screens in the chat.')]);
        const role = new Role(RoleDetails.of({ id: 'powerplay', company: 'Powerplay', family: ColourFamily.PINK, figures: [users], supporting: [languages], points: ['Owned the release train.'] }));
        assert.ok(!role.isGrouped);
        assert.deepEqual(role.groups, []);
        assert.deepEqual(role.points, ['Owned the release train.']);
        assert.deepEqual(role.figures, [users]);
        assert.deepEqual(role.supporting, [languages]);
        assert.deepEqual(role.links, []);
        assert.ok(Object.isFrozen(role.figures) && Object.isFrozen(role.supporting));
    });

    it('rejects a role with both groups and points, or with neither', () => {
        assert.throws(() => new Role(RoleDetails.of({ groups: [build], points: ['Also this.'] })), {
            name: 'RangeError',
            message: 'Role "licious" lists achievements both in groups and as points; use one or the other.',
        });
        assert.throws(() => new Role(RoleDetails.of()), { message: 'Role "licious" needs achievements, either in groups or as points.' });
        assert.throws(() => new Role(RoleDetails.of({ groups: [], points: [] })), RangeError);
    });

    it('rejects groups that share an id', () => {
        const twin = new AchievementGroup('licious-build', 'Another title', ['Another point.']);
        assert.throws(() => new Role(RoleDetails.of({ groups: [build, twin] })), { message: /achievement group ids repeats "licious-build"/ });
    });

    it('rejects the same figure stated twice, in a group, as a primary figure or as a supporting one', () => {
        const again = new KeyFigure('1,679', 'files, said again.');
        assert.throws(() => new Role(RoleDetails.of({ groups: [build], figures: [again] })), { message: 'Role "licious" figures repeats "1,679".' });
        assert.throws(() => new Role(RoleDetails.of({ groups: [build], supporting: [new FigureSet([again])] })), { message: 'Role "licious" figures repeats "1,679".' });
    });

    it('rejects repeated or blank points and technologies', () => {
        assert.throws(() => new Role(RoleDetails.of({ points: ['Same.', 'Same.'] })), /repeats "Same\."/);
        assert.throws(() => new Role(RoleDetails.of({ points: [' '] })), RangeError);
        assert.throws(() => new Role(RoleDetails.of({ points: ['A point.'], stack: [] })), { message: 'Role "licious" stack must not be empty.' });
        assert.throws(() => new Role(RoleDetails.of({ points: ['A point.'], stack: ['Android', 'Android'] })), { message: 'Role "licious" stack repeats "Android".' });
    });

    it('rejects an id that cannot be an anchor and blank text', () => {
        assert.throws(() => new Role(RoleDetails.of({ id: 'Licious Foods', points: ['A point.'] })), { message: /Role id must be an anchor id/ });
        for (const field of ['company', 'title', 'place', 'context']) {
            assert.throws(() => new Role(RoleDetails.of({ [field]: '', points: ['A point.'] })), { message: new RegExp(`Role "licious" ${field}`) }, field);
        }
    });
});
