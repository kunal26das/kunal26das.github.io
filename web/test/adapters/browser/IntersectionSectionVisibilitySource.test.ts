import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { IntersectionSectionVisibilitySource } from '../../../src/adapters/browser/IntersectionSectionVisibilitySource.ts';

type Entry = { target: { id: string }; isIntersecting: boolean };

/** An IntersectionObserver whose reports a test sends by hand. */
class FakeObserver {
    readonly callback: (entries: Entry[]) => void;
    readonly options: { rootMargin?: string };
    readonly observed: { id: string }[] = [];
    disconnected = false;

    constructor(callback: (entries: Entry[]) => void, options: { rootMargin?: string }) {
        this.callback = callback;
        this.options = options;
    }

    observe(target: { id: string }): void {
        this.observed.push(target);
    }

    disconnect(): void {
        this.disconnected = true;
    }

    report(changes: Record<string, boolean>): void {
        this.callback(Object.entries(changes).map(([id, isIntersecting]) => ({ target: { id }, isIntersecting })));
    }
}

/** A window with a document holding some sections and an IntersectionObserver class that records its instances. */
class FakeWindow {
    readonly observers: FakeObserver[] = [];
    readonly IntersectionObserver: typeof FakeObserver;
    readonly document: { getElementById(id: string): { id: string } | null };

    constructor(sectionIds: string[]) {
        const observers = this.observers;
        this.IntersectionObserver = class extends FakeObserver {
            constructor(callback: (entries: Entry[]) => void, options: { rootMargin?: string }) {
                super(callback, options);
                observers.push(this);
            }
        };
        this.document = { getElementById: id => (sectionIds.includes(id) ? { id } : null) };
    }
}

describe('IntersectionSectionVisibilitySource', () => {
    it('observes the sections that exist, within the band it was given', () => {
        const browser = new FakeWindow(['experience', 'projects', 'about']);
        new IntersectionSectionVisibilitySource(browser as never, IntersectionSectionVisibilitySource.READING_BAND)
            .observe(['experience', 'projects', 'missing', 'about'], () => {});
        const [observer] = browser.observers;
        assert.ok(observer);
        assert.deepEqual(observer.observed.map(section => section.id), ['experience', 'projects', 'about']);
        assert.equal(observer.options.rootMargin, '-40% 0px -55% 0px');
    });

    it('reports the sections in view each time that changes', () => {
        const browser = new FakeWindow(['experience', 'projects', 'about']);
        const reports: string[][] = [];
        new IntersectionSectionVisibilitySource(browser as never, '0px').observe(['experience', 'projects', 'about'], visible => reports.push([...visible]));
        const observer = browser.observers[0];
        observer?.report({ experience: true });
        observer?.report({ projects: true });
        observer?.report({ experience: false });
        observer?.report({ projects: false, about: true });
        assert.deepEqual(reports, [['experience'], ['experience', 'projects'], ['projects'], ['about']]);
    });

    it('hands each report its own set', () => {
        const browser = new FakeWindow(['experience']);
        const reports: ReadonlySet<string>[] = [];
        new IntersectionSectionVisibilitySource(browser as never, '0px').observe(['experience'], visible => reports.push(visible));
        browser.observers[0]?.report({ experience: true });
        browser.observers[0]?.report({ experience: false });
        assert.deepEqual(reports.map(set => [...set]), [['experience'], []]);
    });

    it('disconnects when observation stops', () => {
        const browser = new FakeWindow(['experience']);
        const stop = new IntersectionSectionVisibilitySource(browser as never, '0px').observe(['experience'], () => {});
        stop();
        assert.equal(browser.observers[0]?.disconnected, true);
    });

    it('reports nothing without IntersectionObserver or a document, or when it throws', () => {
        const throwing = {
            document: { getElementById: () => null },
            IntersectionObserver: class {
                constructor() {
                    throw new Error('Not supported');
                }
            },
        };
        for (const browser of [{ document: { getElementById: () => null } }, { IntersectionObserver: FakeObserver }, {}, throwing]) {
            const stop = new IntersectionSectionVisibilitySource(browser as never, '0px').observe(['experience'], () => assert.fail('nothing should be reported'));
            assert.doesNotThrow(stop);
        }
    });
});
