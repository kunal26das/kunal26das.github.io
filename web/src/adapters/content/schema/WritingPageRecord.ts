/** The writing index's words (record/writingPage.ts). The page is titled "<title> — <name>". */
export interface WritingPageRecord {
    readonly metadata: { readonly title: string; readonly description: string };
    readonly title: string;
    readonly intro: string;
    readonly notes: {
        readonly title: string;
        readonly text: string;
        /** The sentence inviting corrections: the words before its email link, the link's text and the words after. */
        readonly correction: { readonly before: string; readonly link: string; readonly after: string };
    };
    readonly feed: { readonly title: string; readonly intro: string; readonly open: string; readonly copy: string; readonly copied: string };
}
