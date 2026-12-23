import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NoticeSection } from '../../../src/domain/model/NoticeSection.ts';

describe('NoticeSection', () => {
    it('holds the id of its heading and the title its contents list shows', () => {
        const section = new NoticeSection('storage', 'Browser preferences');
        assert.deepEqual([section.id, section.title], ['storage', 'Browser preferences']);
        assert.ok(Object.isFrozen(section));
    });

    it('rejects an id that cannot be a fragment, and a blank title', () => {
        assert.throws(() => new NoticeSection('two words', 'Title'), /Notice section id/);
        assert.throws(() => new NoticeSection('storage', ' '), /Notice section "storage" title/);
    });
});
