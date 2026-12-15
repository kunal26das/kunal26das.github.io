import type { ThemeName } from '../../domain/model/ThemeName.ts';
import type { SystemThemeSource } from '../port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../port/ThemePreferenceStore.ts';

/** Works out the theme in effect: the visitor's saved choice, otherwise the system's colour scheme. */
export class ResolveTheme {
    private readonly preferences: ThemePreferenceStore;
    private readonly system: SystemThemeSource;

    constructor(preferences: ThemePreferenceStore, system: SystemThemeSource) {
        this.preferences = preferences;
        this.system = system;
    }

    execute(): ThemeName {
        return this.preferences.load().resolve(this.system.current());
    }
}
