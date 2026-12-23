import type { ScrollMetrics } from '../../application/model/ScrollMetrics.ts';
import type { ScrollMetricsSource } from '../../application/port/ScrollMetricsSource.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { ReadingProgressState } from './state/ReadingProgressState.ts';

/**
 * How far through the reading column the visitor is, from 0 at its top (just below the sticky
 * header) to 1 once its end is in view. Unmeasured until start(), and while the page has no
 * reading column, so the bar keeps the style the build rendered it with: none.
 */
export class ReadingProgressViewModel extends ViewModel<ReadingProgressState> {
    private readonly metrics: ScrollMetricsSource;

    constructor(metrics: ScrollMetricsSource) {
        super({ style: undefined });
        this.metrics = metrics;
    }

    /** The share of the column read, from 0 to 1, or null for a page without a reading column. */
    static progressOf(metrics: ScrollMetrics): number | null {
        const column = metrics.column;
        if (column === null) return null;
        const distance = Math.max(1, column.height - metrics.viewportHeight + metrics.headerHeight);
        return Math.min(1, Math.max(0, (metrics.headerHeight - column.top) / distance));
    }

    protected override onStart(): void {
        this.addCleanup(this.metrics.watch([], metrics => {
            const progress = ReadingProgressViewModel.progressOf(metrics);
            if (progress === null) return;
            const transform = `scaleX(${progress})`;
            if (this.state.style?.transform !== transform) this.setState({ style: { transform } });
        }));
    }
}
