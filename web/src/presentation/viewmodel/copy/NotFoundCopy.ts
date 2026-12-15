/** The 404 page's words and destinations, from its content record. The page is titled "<title> — <name>". */
export interface NotFoundCopy {
    readonly metadata: { readonly title: string; readonly description: string };
    readonly title: string;
    readonly intro: string;
    /** Where to go instead, each with a one-line note. Every address starts at the site root. */
    readonly destinations: readonly { readonly href: string; readonly label: string; readonly note: string }[];
    /** The sentence that lists the app pages: its opening words, the pages, and its end. */
    readonly apps: {
        readonly intro: string;
        readonly links: readonly { readonly href: string; readonly label: string }[];
        readonly end: string;
    };
}
