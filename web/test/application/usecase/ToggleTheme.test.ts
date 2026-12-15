import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ResolveTheme } from '../../../src/application/usecase/ResolveTheme.ts';
import { ToggleTheme } from '../../../src/application/usecase/ToggleTheme.ts';
import { FixedSystemThemeSource } from '../../../src/adapters/memory/FixedSystemThemeSource.ts';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';

describe('ToggleTheme', () => {
    it('switches light to dark and saves dark as the choice', () => {
        const store = new InMemoryThemePreferenceStore();
        assert.equal(new ToggleTheme(store).execute(ThemeName.LIGHT), ThemeName.DARK);
        assert.equal(store.load().choice, ThemeName.DARK);
    });

    it('switches dark to light and saves light as the choice', () => {
        const store = new InMemoryThemePreferenceStore(ThemePreference.explicit(ThemeName.DARK));
        assert.equal(new ToggleTheme(store).execute(ThemeName.DARK), ThemeName.LIGHT);
        assert.equal(store.load().choice, ThemeName.LIGHT);
    });

    it('switches from the theme in effect even when it came from the system', () => {
        const store = new InMemoryThemePreferenceStore();
        const inEffect = new ResolveTheme(store, new FixedSystemThemeSource(ThemeName.DARK)).execute();
        assert.equal(new ToggleTheme(store).execute(inEffect), ThemeName.LIGHT);
        assert.equal(store.load().choice, ThemeName.LIGHT);
    });

    it('still switches when storage is blocked, without saving, so the next page follows the system again', () => {
        const blocked = new InMemoryThemePreferenceStore(ThemePreference.none(), false);
        const system = new FixedSystemThemeSource(ThemeName.DARK);
        assert.equal(new ToggleTheme(blocked).execute(ThemeName.DARK), ThemeName.LIGHT);
        assert.ok(!blocked.load().isExplicit);
        assert.equal(new ResolveTheme(blocked, system).execute(), ThemeName.DARK);
    });

    it('returns to the first theme after two switches', () => {
        const toggleTheme = new ToggleTheme(new InMemoryThemePreferenceStore());
        assert.equal(toggleTheme.execute(toggleTheme.execute(ThemeName.LIGHT)), ThemeName.LIGHT);
    });
});
