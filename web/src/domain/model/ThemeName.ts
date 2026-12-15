/**
 * One of the site's two themes. There are exactly two instances, LIGHT and DARK, so they can be
 * compared with ===. How a theme looks (its colours) is the presentation's ThemePalette, not the domain's.
 */
export class ThemeName {
    static readonly LIGHT: ThemeName = new ThemeName('light');
    static readonly DARK: ThemeName = new ThemeName('dark');

    /** The name stored in localStorage["theme"] and set as <html data-theme>. */
    readonly value: 'light' | 'dark';

    private constructor(value: 'light' | 'dark') {
        this.value = value;
        Object.freeze(this);
    }

    /** The theme with this name, or null for anything other than "light" or "dark": unknown names are rejected. */
    static tryParse(value: unknown): ThemeName | null {
        if (value === ThemeName.LIGHT.value) return ThemeName.LIGHT;
        if (value === ThemeName.DARK.value) return ThemeName.DARK;
        return null;
    }

    /** The theme the toggle switches to. */
    get opposite(): ThemeName {
        return this === ThemeName.DARK ? ThemeName.LIGHT : ThemeName.DARK;
    }

    get isDark(): boolean {
        return this === ThemeName.DARK;
    }
}
