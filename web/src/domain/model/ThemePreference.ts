import { ThemeName } from './ThemeName.ts';

/**
 * The visitor's theme preference: an explicit choice of light or dark, or no choice, in which case
 * the system's colour scheme decides. Any stored value other than "light" or "dark" counts as no choice.
 */
export class ThemePreference {
    private static readonly NONE: ThemePreference = new ThemePreference(null);

    /** The chosen theme, or null when the visitor has not chosen. */
    readonly choice: ThemeName | null;

    private constructor(choice: ThemeName | null) {
        this.choice = choice;
        Object.freeze(this);
    }

    static none(): ThemePreference {
        return ThemePreference.NONE;
    }

    static explicit(theme: ThemeName): ThemePreference {
        if (!(theme instanceof ThemeName)) throw new TypeError(`An explicit theme preference needs a ThemeName, not ${String(theme)}.`);
        return new ThemePreference(theme);
    }

    /** Reads a stored value: "light" or "dark" is a choice; anything else, or nothing, is no choice. */
    static fromStoredValue(value: unknown): ThemePreference {
        const theme = ThemeName.tryParse(value);
        return theme === null ? ThemePreference.NONE : new ThemePreference(theme);
    }

    get isExplicit(): boolean {
        return this.choice !== null;
    }

    /** The theme in effect: the choice when there is one, otherwise the system's theme. */
    resolve(system: ThemeName): ThemeName {
        return this.choice ?? system;
    }
}
