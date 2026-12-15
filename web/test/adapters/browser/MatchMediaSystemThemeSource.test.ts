import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MatchMediaSystemThemeSource } from '../../../src/adapters/browser/MatchMediaSystemThemeSource.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';

/** A media query list whose answer a test can change, with the current listener methods. */
class FakeMediaQueryList {
    matches: boolean;
    readonly listeners = new Set<() => void>();

    constructor(matches: boolean) {
        this.matches = matches;
    }

    addEventListener(type: string, listener: () => void): void {
        assert.equal(type, 'change');
        this.listeners.add(listener);
    }

    removeEventListener(type: string, listener: () => void): void {
        assert.equal(type, 'change');
        this.listeners.delete(listener);
    }

    change(matches: boolean): void {
        this.matches = matches;
        for (const listener of [...this.listeners]) listener();
    }
}

/** The pre-Safari-14 media query list, with addListener and removeListener only. */
class LegacyMediaQueryList {
    matches: boolean;
    readonly listeners = new Set<() => void>();

    constructor(matches: boolean) {
        this.matches = matches;
    }

    addListener(listener: () => void): void {
        this.listeners.add(listener);
    }

    removeListener(listener: () => void): void {
        this.listeners.delete(listener);
    }

    change(matches: boolean): void {
        this.matches = matches;
        for (const listener of [...this.listeners]) listener();
    }
}

/** A window whose matchMedia records the queries it is asked. */
class FakeWindow {
    readonly queries: string[] = [];
    private readonly list: object;

    constructor(list: object) {
        this.list = list;
    }

    matchMedia(query: string): object {
        this.queries.push(query);
        return this.list;
    }
}

describe('MatchMediaSystemThemeSource', () => {
    it('asks for the dark colour scheme and reports the system theme', () => {
        const browser = new FakeWindow(new FakeMediaQueryList(true));
        assert.equal(new MatchMediaSystemThemeSource(browser as never).current(), ThemeName.DARK);
        assert.deepEqual(browser.queries, ['(prefers-color-scheme: dark)']);
        assert.equal(new MatchMediaSystemThemeSource(new FakeWindow(new FakeMediaQueryList(false)) as never).current(), ThemeName.LIGHT);
    });

    it('reports each change until unsubscribed', () => {
        const list = new FakeMediaQueryList(false);
        const seen: ThemeName[] = [];
        const stop = new MatchMediaSystemThemeSource(new FakeWindow(list) as never).subscribe(theme => seen.push(theme));
        list.change(true);
        list.change(false);
        stop();
        list.change(true);
        assert.deepEqual(seen, [ThemeName.DARK, ThemeName.LIGHT]);
        assert.equal(list.listeners.size, 0);
    });

    it('falls back to the older listener methods', () => {
        const list = new LegacyMediaQueryList(true);
        const seen: ThemeName[] = [];
        const stop = new MatchMediaSystemThemeSource(new FakeWindow(list) as never).subscribe(theme => seen.push(theme));
        list.change(false);
        stop();
        list.change(true);
        assert.deepEqual(seen, [ThemeName.LIGHT]);
    });

    it('counts as light, and reports no changes, without matchMedia or when it throws', () => {
        const throwing = {
            matchMedia(): never {
                throw new Error('Not supported');
            },
        };
        for (const browser of [{}, throwing, { matchMedia: () => null }]) {
            const source = new MatchMediaSystemThemeSource(browser as never);
            assert.equal(source.current(), ThemeName.LIGHT);
            const stop = source.subscribe(() => assert.fail('no change should be reported'));
            assert.doesNotThrow(stop);
        }
    });

    it('tolerates a media query list that cannot take listeners', () => {
        const list = {
            matches: true,
            addEventListener(): never {
                throw new Error('Not supported');
            },
        };
        const source = new MatchMediaSystemThemeSource(new FakeWindow(list) as never);
        assert.equal(source.current(), ThemeName.DARK);
        assert.doesNotThrow(source.subscribe(() => {}));
        assert.doesNotThrow(() => new MatchMediaSystemThemeSource(new FakeWindow({ matches: false }) as never).subscribe(() => {})());
    });
});
