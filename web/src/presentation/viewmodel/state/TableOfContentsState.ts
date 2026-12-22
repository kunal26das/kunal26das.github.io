/** A page's contents list, with the section being read marked. */
export interface TableOfContentsState {
    /** True for the small-screen disclosure, false for the wide-screen sidebar. */
    readonly compact: boolean;
    readonly items: readonly {
        readonly id: string;
        readonly label: string;
        readonly href: string;
        /** "location" on the section being read, otherwise undefined. */
        readonly current: 'location' | undefined;
    }[];
    /** The in-page address of the section being read (such as "#planning"), or undefined before any. */
    readonly currentHref: string | undefined;
}
