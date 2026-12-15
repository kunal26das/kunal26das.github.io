import type { IslandState } from './IslandState.ts';
import type { SiteFooterState } from './SiteFooterState.ts';

/** The 404 page, ready to render. Every address on it starts at the site root. */
export interface NotFoundViewState {
    readonly header: IslandState;
    readonly title: string;
    readonly intro: string;
    /** Where to go instead, each with a one-line description. */
    readonly destinations: readonly {
        readonly href: string;
        readonly label: string;
        readonly note: string;
        /** The classes of its tile: a tile in the colour of what it leads to. */
        readonly tile: string;
    }[];
    /** The sentence that lists the app pages, which lead to each app's policies and support. */
    readonly apps: {
        readonly intro: string;
        readonly links: readonly {
            readonly href: string;
            readonly label: string;
            /** The text before the link in the list (", " or " or "), or undefined for the first. */
            readonly separator: string | undefined;
        }[];
        readonly end: string;
    };
    readonly footer: SiteFooterState;
}
