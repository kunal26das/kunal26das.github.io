import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ArticleSection } from '../../../src/domain/model/ArticleSection.ts';

describe('ArticleSection', () => {
    it('holds the heading id and the contents title', () => {
        const section = new ArticleSection('module-graph', 'The module graph');
        assert.deepEqual([section.id, section.title], ['module-graph', 'The module graph']);
        assert.ok(Object.isFrozen(section));
    });

    it('rejects an id a contents link could not target, and a blank title', () => {
        assert.throws(() => new ArticleSection('module graph', 'The module graph'), { message: /Article section id must be an anchor id/ });
        assert.throws(() => new ArticleSection('module-graph', ''), { message: /"module-graph" title must be non-blank/ });
    });
});
