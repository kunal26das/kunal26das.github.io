import { ThemeName } from '../../domain/model/ThemeName.ts';
import { LocalStorageThemePreferenceStore } from './LocalStorageThemePreferenceStore.ts';

/**
 * The inline script every page's head runs before its stylesheets load. It applies a saved "light"
 * or "dark" choice to <html data-theme>, so the first paint is already in the chosen theme: the
 * boot-time form of LocalStorageThemePreferenceStore.load() and DocumentThemeSurface.apply(),
 * written out because it must run before any other script. When storage is blocked, or holds
 * anything else, it does nothing and the stylesheet follows the system's colour scheme.
 */
export class ThemeBootScript {
    private static readonly KEY = /^[A-Za-z0-9_-]+$/;

    /** The script's source, for an inline <script> element. */
    readonly source: string;

    /** The storage key defaults to the one the theme preference store uses. */
    constructor(storageKey: string = LocalStorageThemePreferenceStore.KEY) {
        if (!ThemeBootScript.KEY.test(storageKey)) {
            throw new RangeError(`The theme storage key must be letters, digits, "_" or "-", not "${storageKey}".`);
        }
        const light = ThemeName.LIGHT.value;
        const dark = ThemeName.DARK.value;
        this.source = `try{var t=localStorage.getItem('${storageKey}');if(t==='${light}'||t==='${dark}')document.documentElement.dataset.theme=t}catch(e){}`;
        Object.freeze(this);
    }
}
