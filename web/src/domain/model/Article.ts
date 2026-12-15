import { Guard } from './Guard.ts';
import type { ArticleSection } from './ArticleSection.ts';
import type { CalendarDate } from './CalendarDate.ts';
import type { Link } from './Link.ts';

/**
 * A published article. One article feeds its own page, the homepage's Writing section, the writing
 * index and the RSS feed, so everything they show about it lives here. Where it is published is the
 * presentation's SiteRoutes, not the article's.
 */
export class Article {
    readonly slug: string;
    /** The short title used in lists and as the page heading. */
    readonly title: string;
    /** The full title used for the document title, sharing and the feed. */
    readonly pageTitle: string;
    readonly subtitle: string;
    readonly topic: string;
    /** The publication day: it orders the articles and dates the feed and structured data. */
    readonly published: CalendarDate;
    /**
     * The date the article shows: its publication day, or that day's month or year where the article
     * chose to show only that (July 2026 for an article published on 20 July 2026).
     */
    readonly shownDate: CalendarDate;
    readonly readingMinutes: number;
    readonly summary: string;
    /** The description for search results. */
    readonly description: string;
    /** The description for social previews: the article's own, or else its summary. */
    readonly socialDescription: string;
    readonly keywords: readonly string[];
    /** The sections its contents list names, in reading order. */
    readonly sections: readonly ArticleSection[];
    /** The project the article explores, for the reader's next step. */
    readonly project: Link;
    /** The article body as HTML, rendered as is. */
    readonly body: string;

    constructor(details: {
        readonly slug: string;
        readonly title: string;
        readonly pageTitle: string;
        readonly subtitle: string;
        readonly topic: string;
        readonly published: CalendarDate;
        /** How precisely the article shows its publication date; the day unless it says otherwise. */
        readonly datePrecision?: 'day' | 'month' | 'year';
        readonly readingMinutes: number;
        readonly summary: string;
        readonly description: string;
        readonly socialDescription?: string | null;
        readonly keywords: readonly string[];
        readonly sections: readonly ArticleSection[];
        readonly project: Link;
        readonly body: string;
    }) {
        this.slug = Guard.slug(details.slug, 'Article slug');
        const field = `Article "${details.slug}"`;
        this.title = Guard.text(details.title, `${field} title`);
        this.pageTitle = Guard.text(details.pageTitle, `${field} page title`);
        this.subtitle = Guard.text(details.subtitle, `${field} subtitle`);
        this.topic = Guard.text(details.topic, `${field} topic`);
        if (details.published.precision !== 'day') {
            throw new RangeError(`${field} publication date must be a day, not "${details.published.iso}".`);
        }
        this.published = details.published;
        const precision = details.datePrecision ?? 'day';
        if (!['day', 'month', 'year'].includes(precision)) {
            throw new RangeError(`${field} date precision must be "day", "month" or "year", not "${String(precision)}".`);
        }
        this.shownDate = details.published.truncated(precision);
        this.readingMinutes = Guard.positiveInteger(details.readingMinutes, `${field} reading time`);
        this.summary = Guard.text(details.summary, `${field} summary`);
        this.description = Guard.text(details.description, `${field} description`);
        this.socialDescription = Guard.optionalText(details.socialDescription, `${field} social description`) ?? this.summary;
        this.keywords = Guard.textList(details.keywords, `${field} keywords`);
        this.sections = Guard.nonEmptyList(details.sections, `${field} sections`);
        Guard.distinct(this.sections.map(section => section.id), `${field} section ids`);
        this.project = details.project;
        this.body = Guard.text(details.body, `${field} body`);
        Object.freeze(this);
    }
}
