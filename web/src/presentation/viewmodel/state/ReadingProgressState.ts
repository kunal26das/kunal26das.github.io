/** The reading progress bar: no style until the page has been measured, then a horizontal scale from 0 to 1. */
export interface ReadingProgressState {
    readonly style: { readonly transform: string } | undefined;
}
