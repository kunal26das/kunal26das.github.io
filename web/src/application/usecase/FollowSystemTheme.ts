import type { ThemeName } from '../../domain/model/ThemeName.ts';
import type { SystemThemeSource } from '../port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../port/ThemePreferenceStore.ts';

/**
 * Follows the system's colour scheme while the visitor has saved no choice: each time the system's
 * theme changes, the listener hears the theme now in effect, unless a saved choice outranks it.
 */
export class FollowSystemTheme {
    private readonly preferences: ThemePreferenceStore;
    private readonly system: SystemThemeSource;

    constructor(preferences: ThemePreferenceStore, system: SystemThemeSource) {
        this.preferences = preferences;
        this.system = system;
    }

    /** Starts following; returns a function that stops. */
    execute(listener: (theme: ThemeName) => void): () => void {
        return this.system.subscribe(theme => {
            const preference = this.preferences.load();
            if (!preference.isExplicit) listener(preference.resolve(theme));
        });
    }
}
