import { ScrollMetrics } from '../../src/application/model/ScrollMetrics.ts';
import type { ScrollMetricsSource } from '../../src/application/port/ScrollMetricsSource.ts';

/** Scroll measurements a test reports by hand, recording which headings were asked for. */
export class ControllableScrollMetricsSource implements ScrollMetricsSource {
    readonly watched: (readonly string[])[] = [];
    private readonly listeners = new Set<(metrics: ScrollMetrics) => void>();

    watch(headingIds: readonly string[], listener: (metrics: ScrollMetrics) => void): () => void {
        this.watched.push([...headingIds]);
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    /** Reports a measurement to every watcher. */
    report(details: ConstructorParameters<typeof ScrollMetrics>[0]): void {
        const metrics = new ScrollMetrics(details);
        for (const listener of [...this.listeners]) listener(metrics);
    }

    get watcherCount(): number {
        return this.listeners.size;
    }
}
