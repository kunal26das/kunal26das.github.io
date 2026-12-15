/** The theme toggle: hidden until the theme in effect is known, then naming the theme it switches to. */
export interface ThemeToggleState {
    readonly hidden: boolean;
    /** "Dark" or "Light". */
    readonly label: string;
    /** "Switch to dark theme" or "Switch to light theme". */
    readonly ariaLabel: string;
}
