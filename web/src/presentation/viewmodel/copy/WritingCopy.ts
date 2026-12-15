/** The writing index's words, from its content record. The index is titled "<title> — <name>". */
export interface WritingCopy {
    readonly metadata: { readonly title: string; readonly description: string };
    readonly title: string;
    readonly intro: string;
    readonly notes: {
        readonly title: string;
        readonly text: string;
        /** The sentence inviting corrections, around its email link. */
        readonly correction: { readonly before: string; readonly link: string; readonly after: string };
    };
    readonly feed: { readonly title: string; readonly intro: string; readonly open: string; readonly copy: string; readonly copied: string };
}
