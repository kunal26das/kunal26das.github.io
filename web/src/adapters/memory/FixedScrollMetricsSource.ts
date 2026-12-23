import { ScrollMetrics } from '../../application/model/ScrollMetrics.ts';
import type { ScrollMetricsSource } from '../../application/port/ScrollMetricsSource.ts';

/**
 * A page that never scrolls, for build-time rendering and tests. Without metrics it behaves like a
 * page that cannot be measured (it never reports); with them, watching reports them once, keeping
 * only the requested headings, in the order requested, as the browser's source does.
 */
export class FixedScrollMetricsSource implements ScrollMetricsSource {
    private readonly metrics: ScrollMetrics | null;

    constructor(metrics: ScrollMetrics | null = null) {
        this.metrics = metrics;
    }

    watch(headingIds: readonly string[], listener: (metrics: ScrollMetrics) => void): () => void {
        const metrics = this.metrics;
        if (metrics !== null) {
            const tops = new Map(metrics.headings.map(heading => [heading.id, heading.top]));
            listener(new ScrollMetrics({
                headerHeight: metrics.headerHeight,
                viewportHeight: metrics.viewportHeight,
                column: metrics.column,
                headings: headingIds.flatMap(id => {
                    const top = tops.get(id);
                    return top === undefined ? [] : [{ id, top }];
                }),
                pageRemaining: metrics.pageRemaining,
            }));
        }
        return () => {};
    }
}
