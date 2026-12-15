import type { ScrollMetrics } from '../model/ScrollMetrics.ts';

/** Measures how far the visitor has scrolled through a reading column. Implementations never throw. */
export interface ScrollMetricsSource {
    /**
     * Calls the listener with measurements now and after each scroll or resize (at most once per
     * frame), including the positions of the given headings that exist. Returns a function that stops watching.
     */
    watch(headingIds: readonly string[], listener: (metrics: ScrollMetrics) => void): () => void;
}
