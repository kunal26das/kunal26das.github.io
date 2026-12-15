/** An element of the résumé source, as ResumeDefaultView parses it. */
export interface ResumeElement {
    readonly tag: string;
    readonly attributes: ReadonlyMap<string, string>;
    /** Elements and decoded text, in document order. */
    readonly children: (ResumeElement | string)[];
}
