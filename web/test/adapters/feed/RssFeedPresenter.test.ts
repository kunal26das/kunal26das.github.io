import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { RssFeedPresenter } from '../../../src/adapters/feed/RssFeedPresenter.ts';
import { StaticArticleRepository } from '../../../src/adapters/content/StaticArticleRepository.ts';
import { articles } from '../../../src/adapters/content/record/articles.ts';
import { site } from '../../../src/adapters/content/record/site.ts';
import { ListArticles } from '../../../src/application/usecase/ListArticles.ts';
import type { Article } from '../../../src/domain/model/Article.ts';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { SiteRoutes } from '../../../src/presentation/common/SiteRoutes.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

/** The articles as ListArticles gives them, newest first, from a repository holding these. */
const listing = (...articles: Article[]): ListArticles => new ListArticles({ all: () => articles, findBySlug: () => null });

describe('RssFeedPresenter', () => {
    const routes = new SiteRoutes();
    const feedOf = (articles: ListArticles, details: { origin?: string; title?: string; description?: string } = {}): RssFeedPresenter =>
        new RssFeedPresenter({ origin: 'https://example.com', title: 'Ada — Writing', description: 'Notes on building apps.', routes, articles, ...details });

    it('formats the channel and one item per article, newest first', () => {
        const feed = feedOf(listing(
            ArticleFixture.article({ slug: 'older', pageTitle: 'An older piece', summary: 'Earlier notes.', published: CalendarDate.parse('2026-07-20') }),
            ArticleFixture.article(),
        )).present();
        assert.equal(feed, `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>Ada — Writing</title>
        <link>https://example.com/blog/</link>
        <description>Notes on building apps.</description>
        <language>en</language>
        <atom:link href="https://example.com/feed.xml" rel="self" type="application/rss+xml" />
        <item>
            <title>A sample: the full title</title>
            <link>https://example.com/blog/sample-article/</link>
            <guid isPermaLink="true">https://example.com/blog/sample-article/</guid>
            <pubDate>Wed, 09 Sep 2026 00:00:00 +0000</pubDate>
            <description>A summary of the sample.</description>
        </item>
        <item>
            <title>An older piece</title>
            <link>https://example.com/blog/older/</link>
            <guid isPermaLink="true">https://example.com/blog/older/</guid>
            <pubDate>Mon, 20 Jul 2026 00:00:00 +0000</pubDate>
            <description>Earlier notes.</description>
        </item>
    </channel>
</rss>
`);
    });

    it('escapes reserved characters so the feed stays well-formed', () => {
        const feed = feedOf(listing(ArticleFixture.article({ pageTitle: 'Generics: List<T> & friends', summary: 'Use <b> & "quotes" > none' })), {
            title: 'Q&A <notes>',
            description: 'Tips & tricks > rules',
        }).present();
        assert.match(feed, /<title>Q&amp;A &lt;notes&gt;<\/title>/);
        assert.match(feed, /<description>Tips &amp; tricks &gt; rules<\/description>/);
        assert.match(feed, /<title>Generics: List&lt;T&gt; &amp; friends<\/title>/);
        assert.match(feed, /<description>Use &lt;b&gt; &amp; "quotes" &gt; none<\/description>/);
    });

    it('dates each item at midnight UTC on its publication day', () => {
        const feed = feedOf(listing(ArticleFixture.article({ published: CalendarDate.parse('2024-02-29') }))).present();
        assert.match(feed, /<pubDate>Thu, 29 Feb 2024 00:00:00 \+0000<\/pubDate>/);
    });

    it('formats an empty channel when there are no articles', () => {
        const feed = feedOf(listing()).present();
        assert.match(feed, /<atom:link [^>]+\/>\n\n    <\/channel>/);
        assert.doesNotMatch(feed, /<item>/);
    });

    it('rejects an origin with a trailing slash or without https, and blank channel text', () => {
        assert.throws(() => feedOf(listing(), { origin: 'https://example.com/' }), { message: 'Feed origin must not end with "/": "https://example.com/".' });
        assert.throws(() => feedOf(listing(), { origin: 'http://example.com' }), /Feed origin must be an https/);
        assert.throws(() => feedOf(listing(), { title: '' }), /Feed title/);
        assert.throws(() => feedOf(listing(), { description: ' ' }), /Feed description/);
    });

    it('takes every address from the routes it is given', () => {
        const moved = { writing: '/notes/', feed: '/notes.xml', article: (slug: string) => `/notes/${slug}.html` };
        const feed = new RssFeedPresenter({ origin: 'https://example.com', title: 'T', description: 'D', routes: moved, articles: listing(ArticleFixture.article()) }).present();
        assert.match(feed, /<link>https:\/\/example\.com\/notes\/<\/link>/);
        assert.match(feed, /<atom:link href="https:\/\/example\.com\/notes\.xml"/);
        assert.match(feed, /<guid isPermaLink="true">https:\/\/example\.com\/notes\/sample-article\.html<\/guid>/);
    });

    it('lists the site’s articles newest first, each linking to its page', () => {
        const folder = new URL('../../../src/adapters/content/article/', import.meta.url);
        const bodies = Object.fromEntries(readdirSync(folder).map(name => [name, readFileSync(new URL(name, folder), 'utf8')]));
        const listArticles = new ListArticles(new StaticArticleRepository(articles, bodies));
        const listed = listArticles.execute();
        const feed = new RssFeedPresenter({ origin: site.origin, title: site.feedTitle, description: site.feedDescription, routes, articles: listArticles }).present();
        const links = [...feed.matchAll(/<link>([^<]+)<\/link>/g)].map(match => match[1]);
        assert.deepEqual(links, [`${site.origin}/blog/`, ...listed.map(article => `${site.origin}/blog/${article.slug}/`)]);
        assert.equal([...feed.matchAll(/<guid isPermaLink="true">/g)].length, articles.length);
        assert.match(feed, /<title>Kunal Das — Writing<\/title>/);
    });
});
