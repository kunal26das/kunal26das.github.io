import { ThemeName } from '../../domain/model/ThemeName.ts';
import type { ThemeSurface } from '../../application/port/ThemeSurface.ts';
import type { FollowSystemTheme } from '../../application/usecase/FollowSystemTheme.ts';
import type { ResolveTheme } from '../../application/usecase/ResolveTheme.ts';
import type { ToggleTheme } from '../../application/usecase/ToggleTheme.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { ThemeToggleState } from './state/ThemeToggleState.ts';

/**
 * The theme toggle. Until start() it is unresolved: hidden, and offering the dark theme, which is
 * exactly what the build renders without JavaScript. start() resolves the theme in effect (the
 * saved choice, otherwise the system's), shows it on the page and reveals the toggle, then follows
 * the system's colour scheme while nothing is saved. toggle() switches to the opposite theme and
 * saves it as the visitor's choice; with storage blocked it still switches, for this page only.
 * The rules live in the use cases; this view model only shows their result.
 */
export class ThemeToggleViewModel extends ViewModel<ThemeToggleState> {
    private readonly resolveTheme: ResolveTheme;
    private readonly toggleTheme: ToggleTheme;
    private readonly followSystemTheme: FollowSystemTheme;
    private readonly surface: ThemeSurface;
    private theme: ThemeName | null = null;

    constructor(details: {
        readonly resolveTheme: ResolveTheme;
        readonly toggleTheme: ToggleTheme;
        readonly followSystemTheme: FollowSystemTheme;
        readonly surface: ThemeSurface;
    }) {
        super(ThemeToggleViewModel.stateFor(null));
        this.resolveTheme = details.resolveTheme;
        this.toggleTheme = details.toggleTheme;
        this.followSystemTheme = details.followSystemTheme;
        this.surface = details.surface;
    }

    /** Switches to the opposite of the theme in effect and saves it as the visitor's choice. */
    toggle(): void {
        const current = this.theme ?? this.resolveTheme.execute();
        this.show(this.toggleTheme.execute(current));
    }

    protected override onStart(): void {
        this.show(this.resolveTheme.execute());
        this.addCleanup(this.followSystemTheme.execute(theme => this.show(theme)));
    }

    private show(theme: ThemeName): void {
        this.theme = theme;
        this.surface.apply(theme);
        this.setState(ThemeToggleViewModel.stateFor(theme));
    }

    /** The toggle names the theme it switches to; unresolved, it is hidden and offers dark. */
    private static stateFor(theme: ThemeName | null): ThemeToggleState {
        const next = (theme ?? ThemeName.LIGHT).opposite;
        return {
            hidden: theme === null,
            label: next.isDark ? 'Dark' : 'Light',
            ariaLabel: `Switch to ${next.value} theme`,
        };
    }
}
