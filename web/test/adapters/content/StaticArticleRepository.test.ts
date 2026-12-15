import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { StaticArticleRepository } from '../../../src/adapters/content/StaticArticleRepository.ts';
import { articles } from '../../../src/adapters/content/record/articles.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

/** The article body files as the build's import.meta.glob hands them over: relative path to HTML. */
class BodyFiles {
    static readonly FOLDER = new URL('../../../src/adapters/content/article/', import.meta.url);

    static read(): Record<string, string> {
        return Object.fromEntries(readdirSync(BodyFiles.FOLDER)
            .filter(name => name.endsWith('.html'))
            .map(name => [`../adapters/content/article/${name}`, readFileSync(new URL(name, BodyFiles.FOLDER), 'utf8')]));
    }
}

describe('StaticArticleRepository', () => {
    const bodies = BodyFiles.read();
    const repository = new StaticArticleRepository(articles, bodies);

    it('maps every article record, in record order, with its body file', () => {
        assert.deepEqual(repository.all().map(article => article.slug), articles.map(record => record.slug));
        for (const record of articles) {
            const article = repository.findBySlug(record.slug);
            assert.ok(article, record.slug);
            assert.deepEqual(
                [article.title, article.pageTitle, article.subtitle, article.topic, article.summary, article.description],
                [record.title, record.pageTitle, record.subtitle, record.topic, record.summary, record.description],
            );
            assert.equal(article.published.iso, record.published);
            assert.equal(article.shownDate.iso, article.published.truncated(record.datePrecision ?? 'day').iso);
            assert.equal(article.readingMinutes, record.readingTime);
            assert.equal(article.socialDescription, record.socialDescription ?? record.summary);
            assert.deepEqual(article.keywords, record.keywords);
            assert.deepEqual(article.sections.map(section => [section.id, section.title]), record.toc);
            assert.deepEqual([article.project.label, article.project.href], [record.project.label, record.project.href]);
            assert.equal(article.body, bodies[`../adapters/content/article/${record.slug}.html`]);
        }
    });

    it('has a body file for every record and a record for every body file', () => {
        assert.equal(Object.keys(bodies).length, articles.length);
    });

    it('finds nothing for an unknown slug', () => {
        assert.equal(repository.findBySlug('no-such-article'), null);
        assert.equal(repository.findBySlug(''), null);
    });

    it('rejects a record without a body file', () => {
        assert.throws(() => new StaticArticleRepository([ArticleFixture.record({ slug: 'lonely' })], {}), {
            name: 'RangeError',
            message: 'Article "lonely" has no body file named lonely.html.',
        });
    });

    it('rejects a body file without a record', () => {
        assert.throws(() => new StaticArticleRepository([ArticleFixture.record({ slug: 'kept' })], ArticleFixture.bodies('kept', 'stray', 'other')), {
            message: 'Article body files without a record: stray.html, other.html.',
        });
    });

    it('rejects two records with the same slug', () => {
        const twins = [ArticleFixture.record({ slug: 'twin' }), ArticleFixture.record({ slug: 'twin' })];
        assert.throws(() => new StaticArticleRepository(twins, ArticleFixture.bodies('twin')), { message: 'Article record 2 repeats the slug "twin".' });
    });

    it('rejects body files that are not HTML or that share a name', () => {
        assert.throws(() => new StaticArticleRepository([], { '../article/notes.md': '# Notes' }), { message: 'Article body "../article/notes.md" is not an .html file.' });
        assert.throws(
            () => new StaticArticleRepository([], { './a/same.html': '<p>A</p>', './b/same.html': '<p>B</p>' }),
            { message: 'Two article body files are named same.html.' },
        );
    });

    it('names the record that breaks an invariant', () => {
        assert.throws(() => new StaticArticleRepository([ArticleFixture.record({ published: '2026-09' })], ArticleFixture.bodies('sample-article')), {
            message: 'Article record 1 ("sample-article"): Article "sample-article" publication date must be a day, not "2026-09".',
        });
        assert.throws(() => new StaticArticleRepository([ArticleFixture.record({ toc: [['first', 'One'], ['first', 'Two']] })], ArticleFixture.bodies('sample-article')), /section ids repeats "first"/);
        assert.throws(() => new StaticArticleRepository([ArticleFixture.record()], { 'sample-article.html': '   ' }), /body must be non-blank text/);
    });

    it('accepts body keys with or without folders', () => {
        const flat = new StaticArticleRepository([ArticleFixture.record()], { 'sample-article.html': '<p>Body</p>' });
        assert.equal(flat.findBySlug('sample-article')?.body, '<p>Body</p>');
    });
});
