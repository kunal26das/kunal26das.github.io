import type { IslandState } from './IslandState.ts';
import type { LinkState } from './LinkState.ts';
import type { SiteFooterState } from './SiteFooterState.ts';

/**
 * A long-form page (an article or the privacy notice), ready to render: its reading progress bar,
 * header, contents for small and wide screens, and body.
 */
export interface ReadingViewState {
    readonly progress: IslandState;
    readonly header: IslandState;
    /** The link above the title back to where the page belongs. */
    readonly back: LinkState;
    readonly title: string;
    readonly subtitle: string;
    /** The author's name, linking to the homepage. */
    readonly author: LinkState;
    /** The contents as a disclosure, for small screens. */
    readonly compactContents: IslandState;
    /** The contents as a sticky sidebar, for wide screens. */
    readonly contents: IslandState;
    /** The body as HTML, rendered as is. */
    readonly body: string;
    /** Where to go next, after the body; undefined when the page offers nothing. */
    readonly next: readonly LinkState[] | undefined;
    readonly footer: SiteFooterState;
}
