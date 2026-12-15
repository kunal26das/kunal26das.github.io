/** The portfolio footer: its copyright line and its links, with the current page marked. */
export interface SiteFooterState {
    readonly copyright: string;
    readonly links: readonly {
        readonly label: string;
        readonly href: string;
        /** "page" on the link to the page being viewed, otherwise undefined. */
        readonly current: 'page' | undefined;
    }[];
}
