import type { SystemThemeSource } from '../application/port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../application/port/ThemePreferenceStore.ts';
import type { ThemeSurface } from '../application/port/ThemeSurface.ts';
import { FollowSystemTheme } from '../application/usecase/FollowSystemTheme.ts';
import { ResolveTheme } from '../application/usecase/ResolveTheme.ts';
import { ToggleTheme } from '../application/usecase/ToggleTheme.ts';
import { ThemeToggleViewModel } from '../presentation/viewmodel/ThemeToggleViewModel.ts';

/** Creates the theme toggle's view model with its use cases, on whichever theme ports it is given. */
export class ThemeViewModelFactory {
    private readonly preferences: ThemePreferenceStore;
    private readonly system: SystemThemeSource;
    private readonly surface: ThemeSurface;

    constructor(ports: { readonly themePreferences: ThemePreferenceStore; readonly systemTheme: SystemThemeSource; readonly themeSurface: ThemeSurface }) {
        this.preferences = ports.themePreferences;
        this.system = ports.systemTheme;
        this.surface = ports.themeSurface;
    }

    themeToggle(): ThemeToggleViewModel {
        return new ThemeToggleViewModel({
            resolveTheme: new ResolveTheme(this.preferences, this.system),
            toggleTheme: new ToggleTheme(this.preferences),
            followSystemTheme: new FollowSystemTheme(this.preferences, this.system),
            surface: this.surface,
        });
    }
}
