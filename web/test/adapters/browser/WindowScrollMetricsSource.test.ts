import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WindowScrollMetricsSource } from '../../../src/adapters/browser/WindowScrollMetricsSource.ts';
import type { ScrollMetrics } from '../../../src/application/model/ScrollMetrics.ts';

/**
 * A reading page: a sticky header, a reading column and headings at positions a test can move, and
 * the document's scrolling element when a test gives it one.
 */
class FakeReadingDocument {
    headerHeight: number | null = 64;
    column: { top: number; height: number } | null = { top: 200, height: 3000 };
    readonly headings = new Map<string, number>([['frames', 400], ['player', 1200]]);
    readonly selectors: string[] = [];
    scrollingElement?: { scrollHeight: number; clientHeight: number; scrollTop: number } | null;

    querySelector(selector: string): object | null {
        this.selectors.push(selector);
        if (selector === '.site-header') return this.headerHeight === null ? null : { offsetHeight: this.headerHeight };
        if (selector === '.prose') return this.column === null ? null : { getBoundingClientRect: () => ({ ...this.column }) };
        return null;
    }

    getElementById(id: string): object | null {
        const top = this.headings.get(id);
        return top === undefined ? null : { getBoundingClientRect: () => ({ top }) };
    }

    scrollBy(distance: number): void {
        if (this.column) this.column = { ...this.column, top: this.column.top - distance };
        for (const [id, top] of this.headings) this.headings.set(id, top - distance);
        if (this.scrollingElement) this.scrollingElement.scrollTop += distance;
    }
}

/** A window that records its listeners and runs animation frames only when the test flushes them. */
class FakeWindow {
    innerHeight = 900;
    readonly document = new FakeReadingDocument();
    readonly listeners = new Map<string, Set<() => void>>();
    readonly options = new Map<string, unknown>();
    readonly frames: (() => void)[] = [];

    addEventListener(type: string, listener: () => void, options?: unknown): void {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type)?.add(listener);
        this.options.set(type, options);
    }

    removeEventListener(type: string, listener: () => void): void {
        this.listeners.get(type)?.delete(listener);
    }

    requestAnimationFrame(callback: () => void): number {
        this.frames.push(callback);
        return this.frames.length;
    }

    dispatch(type: string): void {
        for (const listener of [...(this.listeners.get(type) ?? [])]) listener();
    }

    flushFrames(): void {
        for (const frame of this.frames.splice(0)) frame();
    }

    listenerCount(): number {
        return [...this.listeners.values()].reduce((count, set) => count + set.size, 0);
    }
}

describe('WindowScrollMetricsSource', () => {
    it('measures straight away: header, window, column and the requested headings that exist', () => {
        const browser = new FakeWindow();
        const seen: ScrollMetrics[] = [];
        new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['player', 'missing', 'frames'], metrics => seen.push(metrics));
        assert.equal(seen.length, 1);
        const [first] = seen;
        assert.equal(first?.headerHeight, 64);
        assert.equal(first?.viewportHeight, 900);
        assert.deepEqual(first?.column, { top: 200, height: 3000 });
        assert.deepEqual(first?.headings, [{ id: 'player', top: 1200 }, { id: 'frames', top: 400 }]);
    });

    it('measures again after scrolling, at most once per frame', () => {
        const browser = new FakeWindow();
        const seen: ScrollMetrics[] = [];
        new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['frames'], metrics => seen.push(metrics));
        browser.document.scrollBy(500);
        browser.dispatch('scroll');
        browser.dispatch('scroll');
        browser.dispatch('resize');
        assert.equal(browser.frames.length, 1, 'one frame is scheduled for several events');
        assert.equal(seen.length, 1, 'nothing is measured until the frame runs');
        browser.flushFrames();
        assert.equal(seen.length, 2);
        assert.deepEqual(seen[1]?.column, { top: -300, height: 3000 });
        assert.deepEqual(seen[1]?.headings, [{ id: 'frames', top: -100 }]);
        browser.dispatch('resize');
        assert.equal(browser.frames.length, 1, 'a later event schedules a new frame');
    });

    it('listens to scrolling passively', () => {
        const browser = new FakeWindow();
        new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch([], () => {});
        assert.deepEqual(browser.options.get('scroll'), { passive: true });
        assert.ok(browser.listeners.get('resize')?.size === 1);
    });

    it('stops listening, and ignores a frame already scheduled, once stopped', () => {
        const browser = new FakeWindow();
        const seen: ScrollMetrics[] = [];
        const stop = new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch([], metrics => seen.push(metrics));
        browser.dispatch('scroll');
        stop();
        browser.flushFrames();
        assert.equal(seen.length, 1);
        assert.equal(browser.listenerCount(), 0);
    });

    it('uses the selectors it was given', () => {
        const browser = new FakeWindow();
        new WindowScrollMetricsSource(browser as never, '.product-header', '.notice').watch([], () => {});
        assert.deepEqual(browser.document.selectors, ['.product-header', '.notice']);
    });

    it('measures how far the page can still scroll down, from the document’s scrolling element', () => {
        const browser = new FakeWindow();
        browser.document.scrollingElement = { scrollHeight: 4000, clientHeight: 900, scrollTop: 0 };
        const seen: ScrollMetrics[] = [];
        new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['frames'], metrics => seen.push(metrics));
        assert.equal(seen[0]?.pageRemaining, 3100);
        browser.document.scrollBy(3099.5);
        browser.dispatch('scroll');
        browser.flushFrames();
        assert.equal(seen[1]?.pageRemaining, 0.5);
        browser.document.scrollBy(10);
        browser.dispatch('scroll');
        browser.flushFrames();
        assert.equal(seen[2]?.pageRemaining, 0, 'never less than nothing, even past the end');
    });

    it('leaves how far the page can scroll unmeasured without a scrolling element', () => {
        for (const scrollingElement of [undefined, null]) {
            const browser = new FakeWindow();
            browser.document.scrollingElement = scrollingElement;
            const seen: ScrollMetrics[] = [];
            new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['frames'], metrics => seen.push(metrics));
            assert.equal(seen[0]?.pageRemaining, null);
        }
    });

    it('measures a page without a header or a reading column', () => {
        const browser = new FakeWindow();
        browser.document.headerHeight = null;
        browser.document.column = null;
        const seen: ScrollMetrics[] = [];
        new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['frames'], metrics => seen.push(metrics));
        assert.equal(seen[0]?.headerHeight, 0);
        assert.equal(seen[0]?.column, null);
    });

    it('measures at once on each event when animation frames are unavailable', () => {
        const browser = new FakeWindow();
        const seen: ScrollMetrics[] = [];
        const withoutFrames = Object.assign(browser, { requestAnimationFrame: undefined });
        new WindowScrollMetricsSource(withoutFrames as never, '.site-header', '.prose').watch([], metrics => seen.push(metrics));
        browser.dispatch('scroll');
        browser.dispatch('scroll');
        assert.equal(seen.length, 3);
    });

    it('produces nothing, and never throws, on a page it cannot measure', () => {
        const throwing = Object.assign(new FakeWindow(), {
            document: {
                querySelector(): never {
                    throw new Error('Detached');
                },
            },
        });
        for (const browser of [{}, { document: null }, throwing]) {
            let stop: () => void = () => {};
            assert.doesNotThrow(() => {
                stop = new WindowScrollMetricsSource(browser as never, '.site-header', '.prose').watch(['frames'], () => assert.fail('nothing should be measured'));
            });
            assert.doesNotThrow(stop);
        }
    });
});
