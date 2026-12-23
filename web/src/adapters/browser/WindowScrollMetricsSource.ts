import { ScrollMetrics } from '../../application/model/ScrollMetrics.ts';
import type { ScrollMetricsSource } from '../../application/port/ScrollMetricsSource.ts';

/**
 * Measures a reading page in the window: the sticky header's height, the window's height, the
 * reading column's box, each requested heading's top and how far the page can still scroll down
 * (from the document's scrolling element, when it has one). It measures once when watching starts,
 * then after scrolls and resizes, at most once per animation frame. A page it cannot measure
 * produces no measurements; nothing it does throws.
 */
export class WindowScrollMetricsSource implements ScrollMetricsSource {
    /** The site's sticky header and reading column. */
    static readonly HEADER = '.site-header';
    static readonly READING_COLUMN = '.prose';

    private readonly browser: Partial<Pick<typeof globalThis,
        'document' | 'innerHeight' | 'addEventListener' | 'removeEventListener' | 'requestAnimationFrame'>>;
    private readonly headerSelector: string;
    private readonly columnSelector: string;

    /**
     * Pass the window, and selectors for the sticky header and the reading column
     * (the site's are HEADER and READING_COLUMN).
     */
    constructor(
        browser: Partial<Pick<typeof globalThis,
            'document' | 'innerHeight' | 'addEventListener' | 'removeEventListener' | 'requestAnimationFrame'>>,
        headerSelector: string,
        columnSelector: string,
    ) {
        this.browser = browser;
        this.headerSelector = headerSelector;
        this.columnSelector = columnSelector;
    }

    watch(headingIds: readonly string[], listener: (metrics: ScrollMetrics) => void): () => void {
        const browser = this.browser;
        let queued = false;
        let watching = true;
        const update = (): void => {
            queued = false;
            if (!watching) return;
            const metrics = this.measure(headingIds);
            if (metrics !== null) listener(metrics);
        };
        const schedule = (): void => {
            if (queued) return;
            queued = true;
            try {
                if (typeof browser.requestAnimationFrame === 'function') {
                    browser.requestAnimationFrame(update);
                    return;
                }
            } catch {
                // Fall back to measuring straight away.
            }
            update();
        };
        update();
        try {
            browser.addEventListener?.('scroll', schedule, { passive: true });
            browser.addEventListener?.('resize', schedule);
        } catch {
            // Without events the first measurement stands.
        }
        return () => {
            watching = false;
            try {
                browser.removeEventListener?.('scroll', schedule);
                browser.removeEventListener?.('resize', schedule);
            } catch {
                // Nothing left to stop.
            }
        };
    }

    private measure(headingIds: readonly string[]): ScrollMetrics | null {
        try {
            const document = this.browser.document;
            if (!document) return null;
            const header = document.querySelector<HTMLElement>(this.headerSelector);
            const column = document.querySelector(this.columnSelector)?.getBoundingClientRect() ?? null;
            const page = document.scrollingElement ?? null;
            return new ScrollMetrics({
                headerHeight: header?.offsetHeight ?? 0,
                viewportHeight: this.browser.innerHeight ?? 0,
                column: column === null ? null : { top: column.top, height: column.height },
                headings: headingIds.flatMap(id => {
                    const heading = document.getElementById(id);
                    return heading === null ? [] : [{ id, top: heading.getBoundingClientRect().top }];
                }),
                pageRemaining: page === null ? null : Math.max(0, page.scrollHeight - page.clientHeight - page.scrollTop),
            });
        } catch {
            return null;
        }
    }
}
