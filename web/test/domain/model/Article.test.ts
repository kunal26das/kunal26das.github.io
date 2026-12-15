import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ArticleSection } from '../../../src/domain/model/ArticleSection.ts';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

describe('Article', () => {
    it('holds everything its page, the lists and the feed show', () => {
        const article = ArticleFixture.article();
        assert.equal(article.slug, 'sample-article');
        assert.equal(article.title, 'A sample');
        assert.equal(article.pageTitle, 'A sample: the full title');
        assert.equal(article.subtitle, 'What the sample shows');
        assert.equal(article.topic, 'Testing');
        assert.equal(article.published.iso, '2026-09-09');
        assert.equal(article.readingMinutes, 4);
        assert.equal(article.summary, 'A summary of the sample.');
        assert.equal(article.description, 'A description of the sample for search results.');
        assert.deepEqual(article.keywords, ['Testing', 'Samples']);
        assert.deepEqual(article.sections.map(section => section.id), ['first', 'second']);
        assert.equal(article.project.href, 'https://example.com/sample');
        assert.match(article.body, /^<h2 id="first">/);
        assert.ok(Object.isFrozen(article) && Object.isFrozen(article.sections) && Object.isFrozen(article.keywords));
    });

    it('leaves where it is published to the presentation’s routes', () => {
        assert.ok(!('path' in ArticleFixture.article()));
    });

    it('describes itself for sharing with its summary unless it has its own social description', () => {
        assert.equal(ArticleFixture.article().socialDescription, 'A summary of the sample.');
        assert.equal(ArticleFixture.article({ socialDescription: null }).socialDescription, 'A summary of the sample.');
        assert.equal(ArticleFixture.article({ socialDescription: 'For previews.' }).socialDescription, 'For previews.');
    });

    it('shows its publication day, or only its month or year when the article chose that', () => {
        const published = CalendarDate.parse('2026-07-20');
        assert.equal(ArticleFixture.article({ published }).shownDate, published);
        assert.equal(ArticleFixture.article({ published, datePrecision: 'month' }).shownDate.iso, '2026-07');
        assert.equal(ArticleFixture.article({ published, datePrecision: 'year' }).shownDate.iso, '2026');
        assert.equal(ArticleFixture.article({ published, datePrecision: 'month' }).published, published, 'the publication day still orders and dates it');
        assert.throws(() => ArticleFixture.article({ datePrecision: 'week' }), { message: /date precision must be "day", "month" or "year", not "week"/ });
    });

    it('needs a publication day, not a month or a year', () => {
        assert.throws(() => ArticleFixture.article({ published: CalendarDate.parse('2026-07') }), {
            name: 'RangeError',
            message: 'Article "sample-article" publication date must be a day, not "2026-07".',
        });
        assert.throws(() => ArticleFixture.article({ published: CalendarDate.parse('2026') }), RangeError);
    });

    it('needs a reading time in whole minutes', () => {
        for (const readingMinutes of [0, -4, 4.5]) {
            assert.throws(() => ArticleFixture.article({ readingMinutes }), { message: /reading time must be a whole number of at least 1/ });
        }
    });

    it('rejects a slug that cannot be part of its address', () => {
        for (const slug of ['Doom Port', 'doom_port', 'doom-', '']) {
            assert.throws(() => ArticleFixture.article({ slug }), { message: /Article slug must be lowercase words joined by hyphens/ }, slug);
        }
    });

    it('needs sections with distinct ids for its contents list', () => {
        assert.throws(() => ArticleFixture.article({ sections: [] }), { message: 'Article "sample-article" sections must not be empty.' });
        const twin = [new ArticleSection('first', 'One'), new ArticleSection('first', 'Two')];
        assert.throws(() => ArticleFixture.article({ sections: twin }), { message: 'Article "sample-article" section ids repeats "first".' });
    });

    it('rejects blank text, a blank body and repeated keywords', () => {
        for (const field of ['title', 'pageTitle', 'subtitle', 'topic', 'summary', 'description', 'body']) {
            assert.throws(() => ArticleFixture.article({ [field]: '' }), RangeError, field);
        }
        assert.throws(() => ArticleFixture.article({ keywords: ['Kotlin', 'Kotlin'] }), { message: /keywords repeats "Kotlin"/ });
        assert.throws(() => ArticleFixture.article({ keywords: [] }), RangeError);
    });
});
