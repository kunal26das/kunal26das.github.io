import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AchievementGroup } from '../../../src/domain/model/AchievementGroup.ts';
import { KeyFigure } from '../../../src/domain/model/KeyFigure.ts';

describe('AchievementGroup', () => {
    it('holds an anchor id, a title and its points in order', () => {
        const points = ['Ran the release train.', 'Built the release console.'];
        const group = new AchievementGroup('licious-release', 'Release engineering', points);
        points.push('Added later.');
        assert.equal(group.id, 'licious-release');
        assert.equal(group.title, 'Release engineering');
        assert.deepEqual(group.points, ['Ran the release train.', 'Built the release console.']);
        assert.ok(Object.isFrozen(group) && Object.isFrozen(group.points));
        assert.equal(group.figure, null);
    });

    it('may lead with a primary figure, and then needs no other point', () => {
        const figure = new KeyFigure('418', 'pull requests reviewed from 26 engineers over two years.');
        const led = new AchievementGroup('licious-release', 'Release engineering', [], figure);
        assert.equal(led.figure, figure);
        assert.deepEqual(led.points, []);
        assert.ok(Object.isFrozen(led.points));
        const more = new AchievementGroup('licious-release', 'Release engineering', ['I also ran the release train.'], figure);
        assert.deepEqual(more.points, ['I also ran the release train.']);
        assert.throws(() => new AchievementGroup('build', 'Build', ['Same.', 'Same.'], figure), { message: /repeats "Same\."/ });
    });

    it('rejects an id that cannot be linked to', () => {
        assert.throws(() => new AchievementGroup('release engineering', 'Release', ['A point.']), { message: /Achievement group id must be an anchor id/ });
    });

    it('rejects a blank title and missing, blank or repeated points', () => {
        assert.throws(() => new AchievementGroup('build', ' ', ['A point.']), { message: /"build" title must be non-blank/ });
        assert.throws(() => new AchievementGroup('build', 'Build', []), { message: /"build" points must not be empty/ });
        assert.throws(() => new AchievementGroup('build', 'Build', ['A point.', '']), RangeError);
        assert.throws(() => new AchievementGroup('build', 'Build', ['Same.', 'Same.']), { message: /repeats "Same\."/ });
    });
});
