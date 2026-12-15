import type { LinkRecord } from './LinkRecord.ts';

/** The 404 page's words and destinations (record/notFoundPage.ts). The page is titled "<title> — <name>". */
export interface NotFoundPageRecord {
    readonly metadata: { readonly title: string; readonly description: string };
    readonly title: string;
    readonly intro: string;
    /** Where to go instead, each with a one-line note. Addresses start at the site root, as the page is served at any depth. */
    readonly destinations: readonly (LinkRecord & { readonly note: string })[];
    /** The sentence that lists the app pages: its opening words (with their trailing space), the pages, and its end. */
    readonly apps: { readonly intro: string; readonly links: readonly LinkRecord[]; readonly end: string };
}
