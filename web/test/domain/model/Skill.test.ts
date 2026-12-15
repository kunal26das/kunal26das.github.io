import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Skill } from '../../../src/domain/model/Skill.ts';

describe('Skill', () => {
    it('holds an area and what it covers', () => {
        const skill = new Skill('Languages', 'Kotlin, Swift and TypeScript in production');
        assert.deepEqual([skill.area, skill.detail], ['Languages', 'Kotlin, Swift and TypeScript in production']);
        assert.ok(Object.isFrozen(skill));
    });

    it('rejects a blank area or detail', () => {
        assert.throws(() => new Skill('', 'Kotlin'), { message: /Skill area must be non-blank/ });
        assert.throws(() => new Skill('Android', '  '), { message: /Skill "Android" detail must be non-blank/ });
    });
});
