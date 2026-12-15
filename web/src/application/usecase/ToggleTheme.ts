import { ThemePreference } from '../../domain/model/ThemePreference.ts';
import type { ThemeName } from '../../domain/model/ThemeName.ts';
import type { ThemePreferenceStore } from '../port/ThemePreferenceStore.ts';

/**
 * Switches to the opposite of the theme in effect and saves it as the visitor's explicit choice.
 * When storage is blocked the switch still happens, for the current page only.
 */
export class ToggleTheme {
    private readonly preferences: ThemePreferenceStore;

    constructor(preferences: ThemePreferenceStore) {
        this.preferences = preferences;
    }

    /** Returns the theme now in effect. */
    execute(current: ThemeName): ThemeName {
        const next = current.opposite;
        this.preferences.save(ThemePreference.explicit(next));
        return next;
    }
}
