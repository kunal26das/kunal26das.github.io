import type { DateState } from './DateState.ts';
import type { ReadingViewState } from './ReadingViewState.ts';

/** The website privacy notice, ready to render. */
export interface PrivacyViewState extends ReadingViewState {
    /** When the notice last changed. */
    readonly updated: DateState;
}
