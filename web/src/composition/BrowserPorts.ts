import { DocumentThemeSurface } from '../adapters/browser/DocumentThemeSurface.ts';
import { IntersectionSectionVisibilitySource } from '../adapters/browser/IntersectionSectionVisibilitySource.ts';
import { LocalStorageThemePreferenceStore } from '../adapters/browser/LocalStorageThemePreferenceStore.ts';
import { MatchMediaSystemThemeSource } from '../adapters/browser/MatchMediaSystemThemeSource.ts';
import { NavigatorClipboardWriter } from '../adapters/browser/NavigatorClipboardWriter.ts';
import { SystemClock } from '../adapters/browser/SystemClock.ts';
import { WindowScrollMetricsSource } from '../adapters/browser/WindowScrollMetricsSource.ts';
import type { ClipboardWriter } from '../application/port/ClipboardWriter.ts';
import type { Clock } from '../application/port/Clock.ts';
import type { ScrollMetricsSource } from '../application/port/ScrollMetricsSource.ts';
import type { SectionVisibilitySource } from '../application/port/SectionVisibilitySource.ts';
import type { SystemThemeSource } from '../application/port/SystemThemeSource.ts';
import type { ThemePreferenceStore } from '../application/port/ThemePreferenceStore.ts';
import type { ThemeSurface } from '../application/port/ThemeSurface.ts';
import { ThemePalette } from '../presentation/common/ThemePalette.ts';
import type { InteractionPorts } from './InteractionPorts.ts';

/**
 * The interaction ports as the browser provides them: the theme preference in localStorage, the
 * system scheme from matchMedia, the theme shown on the document, the clipboard, the homepage's
 * reading band, the window's scroll position, measured below the sticky .site-header against
 * the .prose reading column, and the window's clock.
 */
export class BrowserPorts implements InteractionPorts {
    readonly themePreferences: ThemePreferenceStore;
    readonly systemTheme: SystemThemeSource;
    readonly themeSurface: ThemeSurface;
    readonly clipboard: ClipboardWriter;
    readonly sectionVisibility: SectionVisibilitySource;
    readonly scrollMetrics: ScrollMetricsSource;
    readonly clock: Clock;

    constructor(browser: Window & typeof globalThis) {
        this.themePreferences = new LocalStorageThemePreferenceStore(browser);
        this.systemTheme = new MatchMediaSystemThemeSource(browser);
        this.themeSurface = new DocumentThemeSurface(browser.document, ThemePalette.SITE);
        this.clipboard = new NavigatorClipboardWriter(browser.navigator);
        this.sectionVisibility = new IntersectionSectionVisibilitySource(browser, IntersectionSectionVisibilitySource.READING_BAND);
        this.scrollMetrics = new WindowScrollMetricsSource(browser, WindowScrollMetricsSource.HEADER, WindowScrollMetricsSource.READING_COLUMN);
        this.clock = new SystemClock(browser);
    }
}
