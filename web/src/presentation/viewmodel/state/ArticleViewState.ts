import type { DateState } from './DateState.ts';
import type { IslandState } from './IslandState.ts';
import type { ReadingViewState } from './ReadingViewState.ts';

/** An article page, ready to render. */
export interface ArticleViewState extends ReadingViewState {
    readonly published: DateState;
    readonly readingTime: string;
    readonly topic: string;
    /** The "Copy article link" button. */
    readonly copyLink: IslandState;
}
