import { ThemePreference } from '../../domain/model/ThemePreference.ts';
import type { ThemePreferenceStore } from '../../application/port/ThemePreferenceStore.ts';

/**
 * Keeps the theme preference in memory, for build-time rendering and tests. A store created as not
 * writable behaves like blocked browser storage: it keeps its initial preference and refuses saves.
 */
export class InMemoryThemePreferenceStore implements ThemePreferenceStore {
    private preference: ThemePreference;
    private readonly writable: boolean;

    constructor(initial: ThemePreference = ThemePreference.none(), writable: boolean = true) {
        this.preference = initial;
        this.writable = writable;
    }

    load(): ThemePreference {
        return this.preference;
    }

    save(preference: ThemePreference): void {
        if (this.writable) this.preference = preference;
    }
}
