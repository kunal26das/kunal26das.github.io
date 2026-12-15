import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { StaticPagesComposition } from '../../src/composition/StaticPagesComposition.ts';
import { FakeDocument } from '../fixture/FakeDocument.ts';
import { FakeElement } from '../fixture/FakeElement.ts';

/** localStorage, optionally blocked so that every access throws, as browsers do when storage is disabled. */
class FakeStorage {
    readonly values = new Map<string, string>();
    blocked = false;

    getItem(key: string): string | null {
        if (this.blocked) throw new Error('SecurityError');
        return this.values.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        if (this.blocked) throw new Error('SecurityError');
        this.values.set(key, value);
    }

    removeItem(key: string): void {
        this.values.delete(key);
    }
}

/**
 * A static page in a fake browser window: what the composition queries by selector, the root and
 * theme-color tags it changes, a sticky header, a reading column whose headings sit at positions
 * the test chooses, and window listeners whose animation frames run when the test flushes them.
 */
class FakePage {
    readonly document = new FakeDocument();
    readonly storage = new FakeStorage();
    readonly root = new FakeElement('html', this.document);
    readonly metas = [new FakeElement('meta', this.document), new FakeElement('meta', this.document)];
    readonly toggle = new FakeElement('button', this.document, { textContent: 'Dark' });
    readonly summary = new FakeElement('summary', this.document);
    readonly menuLinks = [new FakeElement('a', this.document), new FakeElement('a', this.document)];
    readonly menu = new FakeElement('details', this.document).append(this.summary, ...this.menuLinks);
    readonly bar = new FakeElement('div', this.document);
    readonly headings = [new FakeElement('h2', this.document, { id: 'section-1', textContent: 'One' }), new FakeElement('h2', this.document, { id: 'section-2', textContent: 'Two' })];
    readonly contents = ['#section-1', '#section-2', '#section-1', '#section-2'].map(hash => new FakeElement('a', this.document, { hash }));
    readonly windowListeners = new Map<string, Set<() => void>>();
    readonly frames: (() => void)[] = [];
    readonly tops = new Map<string, number>([['section-1', 400], ['section-2', 1400]]);
    columnTop = 200;
    systemDark = false;
    readonly has: { toggle: boolean; menu: boolean; prose: boolean; bar: boolean; contents: boolean };

    constructor(has: Partial<FakePage['has']> = {}) {
        this.has = { toggle: true, menu: true, prose: false, bar: false, contents: false, ...has };
        this.toggle.hidden = true;
    }

    get window(): never {
        const page = this;
        const document = {
            documentElement: this.root,
            querySelector(selector: string): unknown {
                switch (selector) {
                    case '[data-theme-toggle]': return page.has.toggle ? page.toggle : null;
                    case '.home-menu': return page.has.menu ? page.menu : null;
                    case '[data-reading-progress]': return page.has.bar ? page.bar : null;
                    case '.site-header': return { offsetHeight: 64 };
                    case '.prose': return page.has.prose ? page.column() : null;
                    default: throw new Error(`Unexpected selector ${selector}`);
                }
            },
            querySelectorAll(selector: string): unknown[] {
                if (selector === 'meta[name="theme-color"]') return page.metas;
                if (selector === '.toc a, .toc-mobile a') return page.has.contents ? page.contents : [];
                throw new Error(`Unexpected selector ${selector}`);
            },
            getElementById(id: string): unknown {
                const top = page.tops.get(id);
                return top === undefined ? null : { getBoundingClientRect: () => ({ top }) };
            },
            addEventListener: this.document.addEventListener.bind(this.document),
            removeEventListener: this.document.removeEventListener.bind(this.document),
        };
        return {
            document,
            navigator: {},
            innerHeight: 900,
            get localStorage() {
                return page.storage;
            },
            matchMedia: (query: string) => ({ matches: query === '(prefers-color-scheme: dark)' && page.systemDark, addEventListener() {}, removeEventListener() {} }),
            addEventListener: (type: string, listener: () => void) => {
                if (!this.windowListeners.has(type)) this.windowListeners.set(type, new Set());
                this.windowListeners.get(type)?.add(listener);
            },
            removeEventListener: (type: string, listener: () => void) => this.windowListeners.get(type)?.delete(listener),
            requestAnimationFrame: (callback: () => void) => this.frames.push(callback),
        } as never;
    }

    /** The .prose reading column: its box, and its headings for querySelectorAll('h2[id]'). */
    column(): unknown {
        return {
            getBoundingClientRect: () => ({ top: this.columnTop, height: 3000 }),
            querySelectorAll: (selector: string) => {
                assert.equal(selector, 'h2[id]');
                return this.headings;
            },
        };
    }

    scroll(distance: number): void {
        this.columnTop -= distance;
        for (const [id, top] of this.tops) this.tops.set(id, top - distance);
        for (const listener of [...(this.windowListeners.get('scroll') ?? [])]) listener();
        for (const frame of this.frames.splice(0)) frame();
    }

    get scrollListeners(): number {
        return this.windowListeners.get('scroll')?.size ?? 0;
    }
}

describe('StaticPagesComposition', () => {
    it('applies the system theme, reveals the toggle and names the opposite theme', () => {
        const page = new FakePage();
        page.systemDark = true;
        new StaticPagesComposition(page.window).start();
        assert.equal(page.root.getAttribute('data-theme'), 'dark');
        assert.deepEqual(page.metas.map(meta => meta.getAttribute('content')), ['#0b0e2a', '#0b0e2a']);
        assert.equal(page.toggle.hidden, false);
        assert.equal(page.toggle.textContent, 'Light');
        assert.equal(page.toggle.getAttribute('aria-label'), 'Switch to light theme');
    });

    it('prefers a saved choice, and saves a new one when the toggle is used', () => {
        const page = new FakePage();
        page.systemDark = true;
        page.storage.values.set('theme', 'light');
        new StaticPagesComposition(page.window).start();
        assert.equal(page.root.getAttribute('data-theme'), 'light');
        assert.deepEqual(page.metas.map(meta => meta.getAttribute('content')), ['#eef0f8', '#eef0f8']);
        page.toggle.click();
        assert.equal(page.root.getAttribute('data-theme'), 'dark');
        assert.equal(page.storage.values.get('theme'), 'dark');
        assert.deepEqual(page.metas.map(meta => meta.getAttribute('content')), ['#0b0e2a', '#0b0e2a']);
    });

    it('still resolves and switches the theme when storage is blocked', () => {
        const page = new FakePage();
        page.storage.blocked = true;
        new StaticPagesComposition(page.window).start();
        assert.equal(page.root.getAttribute('data-theme'), 'light');
        page.toggle.click();
        assert.equal(page.root.getAttribute('data-theme'), 'dark');
        assert.equal(page.storage.values.size, 0);
    });

    it('applies the theme on a page without a toggle', () => {
        const page = new FakePage({ toggle: false, menu: false });
        page.systemDark = true;
        new StaticPagesComposition(page.window).start();
        assert.equal(page.root.getAttribute('data-theme'), 'dark');
    });

    it('closes the small-screen menu on Escape and returns focus to the Menu button', () => {
        const page = new FakePage();
        new StaticPagesComposition(page.window).start();
        page.menu.open = true;
        page.menu.deliverToggle();
        page.document.dispatch('keydown', { key: 'Escape' });
        assert.equal(page.menu.open, false);
        assert.equal(page.document.activeElement, page.summary);
    });

    it('spends the first tap outside the open small-screen menu on closing it', () => {
        const page = new FakePage();
        new StaticPagesComposition(page.window).start();
        page.menu.open = true;
        page.menu.deliverToggle();
        const { press, click } = page.headings[0]!.tap();
        assert.equal(page.menu.open, false);
        assert.equal(press.propagationStopped && click.propagationStopped && click.defaultPrevented, true, 'nothing under the tap hears it');
    });

    it('drives the reading progress bar and the contents of a notice', () => {
        const page = new FakePage({ prose: true, bar: true, contents: true });
        new StaticPagesComposition(page.window).start();
        assert.equal(page.bar.style['transform'], 'scaleX(0)', 'measured as soon as the script runs');
        page.scroll(1000);
        assert.equal(page.bar.style['transform'], `scaleX(${(64 - -800) / (3000 - 900 + 64)})`);
        assert.deepEqual(page.contents.map(link => link.getAttribute('aria-current')), ['location', null, 'location', null]);
        page.scroll(300);
        assert.deepEqual(page.contents.map(link => link.getAttribute('aria-current')), [null, 'location', null, 'location']);
    });

    it('leaves a page without reading tools unwatched', () => {
        const prose = new FakePage({ prose: true });
        new StaticPagesComposition(prose.window).start();
        assert.equal(prose.scrollListeners, 0);
        const game = new FakePage({ bar: true, contents: true });
        new StaticPagesComposition(game.window).start();
        assert.equal(game.scrollListeners, 0, 'no reading column, nothing to measure');
    });
});
