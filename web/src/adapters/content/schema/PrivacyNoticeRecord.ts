/**
 * The website privacy notice's record (record/privacyNotice.ts). Its body is privacy.html beside
 * the records; change the update date whenever the body changes.
 */
export interface PrivacyNoticeRecord {
    /** The heading the page shows. */
    readonly title: string;
    /** The fuller name for the document title and structured data. */
    readonly pageTitle: string;
    readonly subtitle: string;
    /** For search results. */
    readonly description: string;
    /** For social previews. */
    readonly socialDescription: string;
    /** The day the notice last changed, YYYY-MM-DD. */
    readonly updated: string;
    /** The contents list: each heading's id in the body and its title. */
    readonly toc: readonly (readonly [id: string, label: string])[];
}
