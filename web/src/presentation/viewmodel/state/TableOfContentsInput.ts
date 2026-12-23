/** What a contents island is created from: its sections in page order, and whether it is the small-screen disclosure. */
export interface TableOfContentsInput {
    readonly items: readonly { readonly id: string; readonly label: string }[];
    readonly compact: boolean;
}
