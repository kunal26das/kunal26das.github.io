import { FixedClock } from '../adapters/memory/FixedClock.ts';
import { FixedScrollMetricsSource } from '../adapters/memory/FixedScrollMetricsSource.ts';
import { FixedSectionVisibilitySource } from '../adapters/memory/FixedSectionVisibilitySource.ts';
import { FixedSystemThemeSource } from '../adapters/memory/FixedSystemThemeSource.ts';
import { InMemoryClipboardWriter } from '../adapters/memory/InMemoryClipboardWriter.ts';
import { InMemoryThemePreferenceStore } from '../adapters/memory/InMemoryThemePreferenceStore.ts';
import { InMemoryThemeSurface } from '../adapters/memory/InMemoryThemeSurface.ts';
import type { ClipboardWriter } from '../application/port/ClipboardWriter.ts';
import type { Clock } from '../application/port/Clock.ts';
import type { ScrollMetricsSource } from '../application/port/ScrollMetricsSource.ts';
import type { SectionVisibilitySource } from '../application/port/SectionVisibilitySource.ts';
import type { SystemThemeSource } from '../application/port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../application/port/ThemePreferenceStore.ts';
import type { ThemeSurface } from '../application/port/ThemeSurface.ts';
import type { InteractionPorts } from './InteractionPorts.ts';

/**
 * The interaction ports for build-time rendering: nothing saved, a light system scheme, nothing to
 * measure, a stopped clock. The build never starts the view models, so these only have to exist; with them the
 * islands render in the unresolved state the browser hydrates.
 */
export class MemoryPorts implements InteractionPorts {
    readonly themePreferences: ThemePreferenceStore = new InMemoryThemePreferenceStore();
    readonly systemTheme: SystemThemeSource = new FixedSystemThemeSource();
    readonly themeSurface: ThemeSurface = new InMemoryThemeSurface();
    readonly clipboard: ClipboardWriter = new InMemoryClipboardWriter();
    readonly sectionVisibility: SectionVisibilitySource = new FixedSectionVisibilitySource();
    readonly scrollMetrics: ScrollMetricsSource = new FixedScrollMetricsSource();
    readonly clock: Clock = new FixedClock();
}
