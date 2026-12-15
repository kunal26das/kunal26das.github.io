import type { ThemeName } from '../../domain/model/ThemeName.ts';

/**
 * The colour each theme gives the browser's chrome (the theme-color meta tags): the page colour,
 * --paper, of site/assets/site.css in that theme. A unit test reads the stylesheet, so a palette
 * change that forgets this file fails instead of leaving the browser chrome in the old colour.
 */
export class ThemePalette {
    private static readonly HEX = /^#[0-9a-f]{6}$/;
    /** The site's palette, as site/assets/site.css defines --paper for the light and dark themes. */
    static readonly SITE: ThemePalette = new ThemePalette('#eef0f8', '#0b0e2a');

    readonly light: string;
    readonly dark: string;

    constructor(light: string, dark: string) {
        for (const [name, color] of [['light', light], ['dark', dark]] as const) {
            if (!ThemePalette.HEX.test(color)) throw new RangeError(`The ${name} theme colour must be a lowercase #rrggbb colour, not "${color}".`);
        }
        this.light = light;
        this.dark = dark;
        Object.freeze(this);
    }

    /** The browser theme colour while the theme is in effect. */
    themeColor(theme: ThemeName): string {
        return theme.isDark ? this.dark : this.light;
    }
}
