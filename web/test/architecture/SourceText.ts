/** A run of text that a view writes into its markup (JSX text), as the source spells it. */
export interface SourceText {
    readonly text: string;
    /** The 1-based line where the text starts. */
    readonly line: number;
}
