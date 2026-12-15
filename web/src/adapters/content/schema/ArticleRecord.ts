import type { LinkRecord } from './LinkRecord.ts';

/**
 * One article in the articles record (record/articles.ts). Its body is the HTML file
 * article/<slug>.html beside the records.
 */
export interface ArticleRecord {
    readonly slug: string;
    readonly title: string;
    readonly pageTitle: string;
    readonly subtitle: string;
    readonly topic: string;
    /** Publication day, YYYY-MM-DD. */
    readonly published: string;
    /** Show only the month (or year) of the publication date, such as "July 2026"; the day otherwise. */
    readonly datePrecision?: 'day' | 'month' | 'year';
    /** Minutes. */
    readonly readingTime: number;
    readonly summary: string;
    readonly description: string;
    /** For social previews when it should differ from the summary. */
    readonly socialDescription?: string;
    readonly keywords: readonly string[];
    /** The contents list: each heading's id in the body and its title. */
    readonly toc: readonly (readonly [id: string, label: string])[];
    readonly project: LinkRecord;
}
