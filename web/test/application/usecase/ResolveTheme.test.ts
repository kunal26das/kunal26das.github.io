import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ResolveTheme } from '../../../src/application/usecase/ResolveTheme.ts';
import { FixedSystemThemeSource } from '../../../src/adapters/memory/FixedSystemThemeSource.ts';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';

describe('ResolveTheme', () => {
    it('follows the system theme while nothing is saved', () => {
        const store = new InMemoryThemePreferenceStore();
        assert.equal(new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.DARK)).execute(), ThemeName.DARK);
        assert.equal(new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.LIGHT)).execute(), ThemeName.LIGHT);
    });

    it('prefers a saved choice to the system theme', () => {
        const store = new InMemoryThemePreferenceStore(ThemePreference.explicit(ThemeName.LIGHT));
        assert.equal(new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.DARK)).execute(), ThemeName.LIGHT);
    });

    it('treats an unrecognised stored value as no choice', () => {
        const store = new InMemoryThemePreferenceStore(ThemePreference.fromStoredValue('auto'));
        assert.equal(new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.DARK)).execute(), ThemeName.DARK);
    });

    it('still resolves a theme when storage is blocked, following the system', () => {
        const blocked = new InMemoryThemePreferenceStore(ThemePreference.none(), false);
        assert.equal(new ResolveTheme(blocked, new FixedSystemThemeSource(ThemeName.DARK)).execute(), ThemeName.DARK);
    });

    it('reads the store each time, so a later choice takes effect', () => {
        const store = new InMemoryThemePreferenceStore();
        const resolveTheme = new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.LIGHT));
        assert.equal(resolveTheme.execute(), ThemeName.LIGHT);
        store.save(ThemePreference.explicit(ThemeName.DARK));
        assert.equal(resolveTheme.execute(), ThemeName.DARK);
    });
});
