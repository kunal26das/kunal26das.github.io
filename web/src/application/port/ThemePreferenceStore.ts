import type { ThemePreference } from '../../domain/model/ThemePreference.ts';

/** Keeps the visitor's theme preference between page views. Implementations never throw. */
export interface ThemePreferenceStore {
    /** The saved preference; no choice when nothing usable is saved or storage cannot be read. */
    load(): ThemePreference;
    /** Saves the preference; when storage cannot be written, the preference is simply not kept. */
    save(preference: ThemePreference): void;
}
