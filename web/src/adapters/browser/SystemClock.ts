import type { Clock } from '../../application/port/Clock.ts';

/**
 * The browser's clock: the window's Date.now(), and a timer that wakes at the start of each minute.
 * Each wake-up is aimed at the next minute boundary rather than repeated at a fixed interval, so the
 * minutes it reports stay on time however late a timer fires (background tabs delay them). Without
 * timers it reports the time once; nothing it does throws.
 */
export class SystemClock implements Clock {
    static readonly MINUTE = 60_000;

    private readonly browser: Partial<Pick<typeof globalThis, 'setTimeout' | 'clearTimeout'>> & { readonly Date: { now(): number } };

    /** Pass the window. */
    constructor(browser: Partial<Pick<typeof globalThis, 'setTimeout' | 'clearTimeout'>> & { readonly Date: { now(): number } }) {
        this.browser = browser;
    }

    now(): number {
        return this.browser.Date.now();
    }

    everyMinute(listener: (now: number) => void): () => void {
        const browser = this.browser;
        let timer: number | undefined;
        let running = true;
        const schedule = (): void => {
            const wait = SystemClock.MINUTE - (this.now() % SystemClock.MINUTE);
            try {
                timer = browser.setTimeout?.(tick, wait);
            } catch {
                // Without timers the time already reported stands.
                timer = undefined;
            }
        };
        const tick = (): void => {
            timer = undefined;
            if (!running) return;
            listener(this.now());
            schedule();
        };
        listener(this.now());
        schedule();
        return () => {
            running = false;
            try {
                if (timer !== undefined) browser.clearTimeout?.(timer);
            } catch {
                // Nothing left to stop.
            }
        };
    }
}
