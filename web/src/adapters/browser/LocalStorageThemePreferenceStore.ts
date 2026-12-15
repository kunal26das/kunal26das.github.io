import { ThemePreference } from '../../domain/model/ThemePreference.ts';
import type { ThemePreferenceStore } from '../../application/port/ThemePreferenceStore.ts';

/**
 * Keeps the theme preference in localStorage["theme"] as "light" or "dark", the contract every
 * page on the site shares (games, the résumé and the static pages read the same key). Missing,
 * blocked or throwing storage loads as no choice, and a save then keeps nothing instead of throwing.
 */
export class LocalStorageThemePreferenceStore implements ThemePreferenceStore {
    static readonly KEY = 'theme';

    private readonly browser: Partial<Pick<typeof globalThis, 'localStorage'>>;

    /** Pass the window; its localStorage is read on every call, because reading it can itself throw. */
    constructor(browser: Partial<Pick<typeof globalThis, 'localStorage'>>) {
        this.browser = browser;
    }

    load(): ThemePreference {
        try {
            return ThemePreference.fromStoredValue(this.browser.localStorage?.getItem(LocalStorageThemePreferenceStore.KEY));
        } catch {
            return ThemePreference.none();
        }
    }

    save(preference: ThemePreference): void {
        try {
            const storage = this.browser.localStorage;
            if (!storage) return;
            if (preference.choice === null) storage.removeItem(LocalStorageThemePreferenceStore.KEY);
            else storage.setItem(LocalStorageThemePreferenceStore.KEY, preference.choice.value);
        } catch {
            // Blocked storage keeps nothing; the theme still changes on the current page.
        }
    }
}
