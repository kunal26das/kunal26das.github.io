import type { ClipboardWriter } from '../application/port/ClipboardWriter.ts';
import type { Clock } from '../application/port/Clock.ts';
import type { ScrollMetricsSource } from '../application/port/ScrollMetricsSource.ts';
import type { SectionVisibilitySource } from '../application/port/SectionVisibilitySource.ts';
import type { SystemThemeSource } from '../application/port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../application/port/ThemePreferenceStore.ts';
import type { ThemeSurface } from '../application/port/ThemeSurface.ts';

/** The platform services the interaction view models use, implemented for the browser or in memory. */
export interface InteractionPorts {
    readonly themePreferences: ThemePreferenceStore;
    readonly systemTheme: SystemThemeSource;
    readonly themeSurface: ThemeSurface;
    readonly clipboard: ClipboardWriter;
    readonly sectionVisibility: SectionVisibilitySource;
    readonly scrollMetrics: ScrollMetricsSource;
    readonly clock: Clock;
}
