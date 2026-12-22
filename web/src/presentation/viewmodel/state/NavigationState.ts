/**
 * The header's brand, main navigation and small-screen menu links. Links are marked "page" on the
 * page they lead to and, in the main navigation on the homepage, "location" while their section is
 * being read.
 */
export interface NavigationState {
    /** The owner's name and mark, linking to the homepage. */
    readonly brand: { readonly name: string; readonly mark: string; readonly href: string };
    /** Experience, Projects, Writing and About, for the main navigation. */
    readonly links: readonly {
        readonly key: string;
        readonly label: string;
        readonly href: string;
        readonly current: 'page' | 'location' | undefined;
    }[];
    /** The same four links for the small-screen menu, which never marks a section. */
    readonly menuLinks: readonly {
        readonly key: string;
        readonly label: string;
        readonly href: string;
        readonly current: 'page' | undefined;
    }[];
    /** The résumé, which both the navigation and the menu offer. */
    readonly resumeHref: string;
    /** The homepage's contact section, which the menu also offers. */
    readonly contactHref: string;
}
