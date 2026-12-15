import { Guard } from '../../domain/model/Guard.ts';
import type { Article } from '../../domain/model/Article.ts';
import type { CalendarDate } from '../../domain/model/CalendarDate.ts';
import type { ListArticles } from '../../application/usecase/ListArticles.ts';

/**
 * Presents the articles as the site's RSS 2.0 feed, published at /feed.xml: a channel linking to
 * the writing index with a self link, then one item per article, newest first as ListArticles gives
 * them, with its full title, its address as link and permanent GUID, a pubDate at midnight UTC on
 * its publication day and its summary.
 */
export class RssFeedPresenter {
    private readonly origin: string;
    private readonly title: string;
    private readonly description: string;
    private readonly routes: { readonly writing: string; readonly feed: string; article(slug: string): string };
    private readonly articles: ListArticles;

    /**
     * The origin has no trailing slash, such as https://kunal26das.github.io; the routes are the
     * presentation's SiteRoutes, which say where the writing index, the feed and each article are.
     */
    constructor(details: {
        readonly origin: string;
        readonly title: string;
        readonly description: string;
        readonly routes: { readonly writing: string; readonly feed: string; article(slug: string): string };
        readonly articles: ListArticles;
    }) {
        const origin = details.origin;
        this.origin = Guard.webAddress(origin, 'Feed origin');
        if (origin.endsWith('/')) throw new RangeError(`Feed origin must not end with "/": "${origin}".`);
        this.title = Guard.text(details.title, 'Feed title');
        this.description = Guard.text(details.description, 'Feed description');
        this.routes = details.routes;
        this.articles = details.articles;
    }

    /** The feed of every article. */
    present(): string {
        const items = this.articles.execute().map(article => this.item(article)).join('\n');
        return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>${this.text(this.title)}</title>
        <link>${this.text(`${this.origin}${this.routes.writing}`)}</link>
        <description>${this.text(this.description)}</description>
        <language>en</language>
        <atom:link href="${this.attribute(`${this.origin}${this.routes.feed}`)}" rel="self" type="application/rss+xml" />
${items}
    </channel>
</rss>
`;
    }

    private item(article: Article): string {
        const link = this.text(`${this.origin}${this.routes.article(article.slug)}`);
        return `        <item>
            <title>${this.text(article.pageTitle)}</title>
            <link>${link}</link>
            <guid isPermaLink="true">${link}</guid>
            <pubDate>${this.pubDate(article.published)}</pubDate>
            <description>${this.text(article.summary)}</description>
        </item>`;
    }

    /** RFC 822 date at midnight UTC, such as "Wed, 09 Sep 2026 00:00:00 +0000". */
    private pubDate(date: CalendarDate): string {
        const midnight = new Date(Date.UTC(date.year, (date.month ?? 1) - 1, date.day ?? 1));
        return midnight.toUTCString().replace('GMT', '+0000');
    }

    /** Escapes text content: &, < and >. */
    private text(value: string): string {
        return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /** Escapes a double-quoted attribute value. */
    private attribute(value: string): string {
        return this.text(value).replace(/"/g, '&quot;');
    }
}
