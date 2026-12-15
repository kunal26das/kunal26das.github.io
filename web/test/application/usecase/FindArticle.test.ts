import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FindArticle } from '../../../src/application/usecase/FindArticle.ts';
import { StaticArticleRepository } from '../../../src/adapters/content/StaticArticleRepository.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

describe('FindArticle', () => {
    const repository = new StaticArticleRepository(
        [ArticleFixture.record({ slug: 'doom-kotlin-port' }), ArticleFixture.record({ slug: 'startup-dependency-graph' })],
        ArticleFixture.bodies('doom-kotlin-port', 'startup-dependency-graph'),
    );
    const findArticle = new FindArticle(repository);

    it('finds the article with the slug', () => {
        const article = findArticle.execute('startup-dependency-graph');
        assert.equal(article?.slug, 'startup-dependency-graph');
        assert.equal(article?.slug, 'startup-dependency-graph');
    });

    it('finds nothing for an unknown slug', () => {
        for (const slug of ['no-such-article', 'DOOM-KOTLIN-PORT', 'doom-kotlin-port/', '']) {
            assert.equal(findArticle.execute(slug), null, slug);
        }
    });
});
