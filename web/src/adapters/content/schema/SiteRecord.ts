/** The site record (record/site.ts): where the site is published and how its feed and previews describe it. */
export interface SiteRecord {
    /** The published origin, without a trailing slash. */
    readonly origin: string;
    /** Root-relative path of the site-wide social preview image, and its alternative text. */
    readonly socialImage: string;
    readonly socialImageAlt: string;
    readonly feedTitle: string;
    readonly feedDescription: string;
}
