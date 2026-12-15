import { DocumentThemeSurface } from '../adapters/browser/DocumentThemeSurface.ts';
import { LocalStorageThemePreferenceStore } from '../adapters/browser/LocalStorageThemePreferenceStore.ts';
import { MatchMediaSystemThemeSource } from '../adapters/browser/MatchMediaSystemThemeSource.ts';
import { WindowScrollMetricsSource } from '../adapters/browser/WindowScrollMetricsSource.ts';
import { ThemePalette } from '../presentation/common/ThemePalette.ts';
import { MenuBinding } from '../presentation/dom/MenuBinding.ts';
import { ReadingBinding } from '../presentation/dom/ReadingBinding.ts';
import { ThemeToggleBinding } from '../presentation/dom/ThemeToggleBinding.ts';
import { MenuViewModel } from '../presentation/viewmodel/MenuViewModel.ts';
import { ReadingViewModelFactory } from './ReadingViewModelFactory.ts';
import { ThemeViewModelFactory } from './ThemeViewModelFactory.ts';

/**
 * The composition root for the static pages (the games, 2048, Involute and the Bounty, Multidex and
 * Touché pages), which load /assets/site.js instead of React. It binds the markup those pages
 * already have to the view models the React islands use: the theme toggle marked
 * data-theme-toggle, the .home-menu disclosure, and on a page with a .prose reading column, the bar
 * marked data-reading-progress and the links of its .toc and .toc-mobile contents. It builds only
 * the browser adapters those three need, and never imports React.
 */
export class StaticPagesComposition {
    private readonly document: Document;
    private readonly theme: ThemeViewModelFactory;
    private readonly reading: ReadingViewModelFactory;

    constructor(browser: Window & typeof globalThis) {
        this.document = browser.document;
        this.theme = new ThemeViewModelFactory({
            themePreferences: new LocalStorageThemePreferenceStore(browser),
            systemTheme: new MatchMediaSystemThemeSource(browser),
            themeSurface: new DocumentThemeSurface(browser.document, ThemePalette.SITE),
        });
        this.reading = new ReadingViewModelFactory(new WindowScrollMetricsSource(browser, WindowScrollMetricsSource.HEADER, WindowScrollMetricsSource.READING_COLUMN));
    }

    /** Applies the theme in effect and binds whatever the page has, at once, so the page's own scripts find it bound. */
    start(): void {
        this.startTheme();
        this.startMenu();
        this.startReading();
    }

    /** Every page applies the theme in effect, with or without a toggle to show it. */
    private startTheme(): void {
        const themeToggle = this.theme.themeToggle();
        const button = this.document.querySelector<HTMLElement>('[data-theme-toggle]');
        if (button !== null) new ThemeToggleBinding(button, themeToggle).bind();
        themeToggle.start();
    }

    /** Static pages mark their current page in their own markup; only the menu needs binding. */
    private startMenu(): void {
        const menu = this.document.querySelector<HTMLDetailsElement>('.home-menu');
        if (menu === null) return;
        const viewModel = new MenuViewModel();
        new MenuBinding(viewModel).attach(menu);
        viewModel.start();
    }

    /** The reading tools of a long notice; the contents follow every second-level heading with an id. */
    private startReading(): void {
        const column = this.document.querySelector(WindowScrollMetricsSource.READING_COLUMN);
        const bar = this.document.querySelector<HTMLElement>('[data-reading-progress]');
        const links = [...this.document.querySelectorAll<HTMLAnchorElement>('.toc a, .toc-mobile a')];
        if (column === null || (bar === null && links.length === 0)) return;
        const sections = [...column.querySelectorAll('h2[id]')].map(heading => ({ id: heading.id, label: heading.textContent ?? '' }));
        const progress = bar === null ? null : this.reading.readingProgress();
        const contents = links.length === 0 ? null : this.reading.tableOfContents(sections, false);
        new ReadingBinding(bar, links).bind(progress, contents);
        progress?.start();
        contents?.start();
    }
}
