import type { DateState } from './DateState.ts';
import type { IslandState } from './IslandState.ts';
import type { LinkState } from './LinkState.ts';
import type { SiteFooterState } from './SiteFooterState.ts';

/** The writing index, ready to render. */
export interface WritingViewState {
    readonly header: IslandState;
    readonly title: string;
    readonly intro: string;
    /** Every article, newest first. */
    readonly articles: readonly {
        /** The tile's classes: its rank and tone, so the newest article leads the list at a larger size. */
        readonly className: string;
        readonly slug: string;
        /** The id of the article's heading, which labels its entry. */
        readonly titleId: string;
        readonly href: string;
        readonly title: string;
        readonly date: DateState;
        readonly topic: string;
        readonly readingTime: string;
        readonly summary: string;
    }[];
    readonly notes: {
        readonly title: string;
        readonly text: string;
        /** The sentence inviting corrections, around its mailto: link. */
        readonly correction: { readonly before: string; readonly link: LinkState; readonly after: string };
    };
    readonly feed: {
        readonly title: string;
        readonly intro: string;
        readonly open: LinkState;
        /** The "Copy feed address" button. */
        readonly copy: IslandState;
    };
    readonly footer: SiteFooterState;
}
