import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ListArticles } from '../../../src/application/usecase/ListArticles.ts';
import { StaticArticleRepository } from '../../../src/adapters/content/StaticArticleRepository.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

describe('ListArticles', () => {
    it('lists articles newest first, keeping the repository order for the same day', () => {
        const records = [
            ArticleFixture.record({ slug: 'summer', published: '2026-07-20' }),
            ArticleFixture.record({ slug: 'startup', published: '2026-09-09' }),
            ArticleFixture.record({ slug: 'spring', published: '2025-03-01' }),
            ArticleFixture.record({ slug: 'algoscope', published: '2026-09-09' }),
            ArticleFixture.record({ slug: 'doom', published: '2026-09-09' }),
        ];
        const repository = new StaticArticleRepository(records, ArticleFixture.bodies('summer', 'startup', 'spring', 'algoscope', 'doom'));
        const listed = new ListArticles(repository).execute();
        assert.deepEqual(listed.map(article => article.slug), ['startup', 'algoscope', 'doom', 'summer', 'spring']);
        assert.ok(Object.isFrozen(listed));
        assert.deepEqual(repository.all().map(article => article.slug), ['summer', 'startup', 'spring', 'algoscope', 'doom'], 'the repository order is untouched');
    });

    it('lists nothing when there are no articles', () => {
        assert.deepEqual(new ListArticles(new StaticArticleRepository([], {})).execute(), []);
    });
});
