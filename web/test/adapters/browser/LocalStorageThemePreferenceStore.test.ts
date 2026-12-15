import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LocalStorageThemePreferenceStore } from '../../../src/adapters/browser/LocalStorageThemePreferenceStore.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';

/** Just enough of Storage, with switches for the ways browsers refuse it. */
class FakeStorage {
    readonly values = new Map<string, string>();
    failReads = false;
    failWrites = false;

    constructor(entries: Record<string, string> = {}) {
        for (const [key, value] of Object.entries(entries)) this.values.set(key, value);
    }

    getItem(key: string): string | null {
        if (this.failReads) throw new Error('SecurityError: storage is disabled');
        return this.values.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        if (this.failWrites) throw new Error('QuotaExceededError');
        this.values.set(key, String(value));
    }

    removeItem(key: string): void {
        if (this.failWrites) throw new Error('SecurityError: storage is disabled');
        this.values.delete(key);
    }
}

describe('LocalStorageThemePreferenceStore', () => {
    it('uses the shared "theme" key', () => {
        assert.equal(LocalStorageThemePreferenceStore.KEY, 'theme');
    });

    it('loads "light" and "dark" as choices', () => {
        assert.equal(new LocalStorageThemePreferenceStore({ localStorage: new FakeStorage({ theme: 'dark' }) } as never).load().choice, ThemeName.DARK);
        assert.equal(new LocalStorageThemePreferenceStore({ localStorage: new FakeStorage({ theme: 'light' }) } as never).load().choice, ThemeName.LIGHT);
    });

    it('loads nothing, or any other value, as no choice', () => {
        const cases: readonly Record<string, string>[] = [{}, { theme: 'auto' }, { theme: '' }, { theme: 'Dark' }, { other: 'dark' }];
        for (const entries of cases) {
            const store = new LocalStorageThemePreferenceStore({ localStorage: new FakeStorage(entries) } as never);
            assert.ok(!store.load().isExplicit, JSON.stringify(entries));
        }
    });

    it('saves a choice as "light" or "dark", and no choice by removing the key', () => {
        const storage = new FakeStorage({ theme: 'auto' });
        const store = new LocalStorageThemePreferenceStore({ localStorage: storage } as never);
        store.save(ThemePreference.explicit(ThemeName.DARK));
        assert.equal(storage.values.get('theme'), 'dark');
        store.save(ThemePreference.explicit(ThemeName.LIGHT));
        assert.equal(storage.values.get('theme'), 'light');
        store.save(ThemePreference.none());
        assert.ok(!storage.values.has('theme'));
    });

    it('treats storage that cannot be read as no choice', () => {
        const storage = new FakeStorage({ theme: 'dark' });
        storage.failReads = true;
        assert.ok(!new LocalStorageThemePreferenceStore({ localStorage: storage } as never).load().isExplicit);
    });

    it('keeps nothing when storage refuses a save, without throwing', () => {
        const storage = new FakeStorage({ theme: 'light' });
        storage.failWrites = true;
        const store = new LocalStorageThemePreferenceStore({ localStorage: storage } as never);
        assert.doesNotThrow(() => store.save(ThemePreference.explicit(ThemeName.DARK)));
        assert.doesNotThrow(() => store.save(ThemePreference.none()));
        assert.equal(storage.values.get('theme'), 'light');
    });

    it('tolerates a window whose localStorage throws on access, or is missing', () => {
        const blocked = {
            get localStorage(): never {
                throw new Error('SecurityError: access is denied for this document');
            },
        };
        for (const browser of [blocked, {}, { localStorage: null }]) {
            const store = new LocalStorageThemePreferenceStore(browser as never);
            assert.ok(!store.load().isExplicit);
            assert.doesNotThrow(() => store.save(ThemePreference.explicit(ThemeName.LIGHT)));
            assert.ok(!store.load().isExplicit);
        }
    });
});
