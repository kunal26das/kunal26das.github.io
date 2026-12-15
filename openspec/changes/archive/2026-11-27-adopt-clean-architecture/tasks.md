## 1. Toolchain

- [x] 1.1 Add `typescript` 7.0.2, `@types/react` 19.3.0 and `@types/react-dom` 19.3.0 as exact development dependencies; add a strict `tsconfig.json` (`strict`, `erasableSyntaxOnly`, `noEmit`, `verbatimModuleSyntax`, `allowImportingTsExtensions`, `noUncheckedIndexedAccess`); add `npm run check` (`tsc --noEmit`, then `node --test` over `web/test`) and make `npm run build` run it first. Verify: `npm ci --prefix web --ignore-scripts` installs from the lockfile and `npm run check --prefix web` passes.
- [x] 1.2 Raise the Node.js floor to 22.18 (native type stripping) in `web/package.json`, the `scripts/build.py` message and the README. Verify: `node --test` runs a `.ts` test without a loader.

## 2. Domain

- [x] 2.1 Add the value objects and entities, one class per file under `src/domain/model`: `CalendarDate`, `Period`, `ModuleFootprint`, `Link`, `AchievementGroup`, `Role`, `Project`, `ArticleSection`, `Article`, `Skill`, `Profile`, `PlatformLayer`, `PlatformStack`, `ThemeName` and `ThemePreference`, each validating its invariants in its constructor or factory. Verify: unit tests cover ordering, formatting-free accessors and every rejected input (impossible module counts, reversed periods, unknown theme names).
- [x] 2.2 Add the repository interfaces `PortfolioRepository` and `ArticleRepository` under `src/domain/repository`. Verify: type check.

## 3. Application

- [x] 3.1 Add the ports `ThemePreferenceStore`, `SystemThemeSource`, `ThemeSurface`, `ClipboardWriter`, `SectionVisibilitySource` and `ScrollMetricsSource` under `src/application/port`, one interface per file. Verify: type check.
- [x] 3.2 Add the use cases `GetPortfolioOverview`, `ListArticles`, `FindArticle`, `ResolveTheme`, `ToggleTheme` and `CopyText` under `src/application/usecase`, each a class with one public `execute` method and its ports injected through the constructor. Verify: unit tests with in-memory adapters, including blocked storage and an unknown article slug.

## 4. Adapters

- [x] 4.1 Move the content to plain records under `src/adapters/content/record` (one exported constant per file) and add `StaticPortfolioRepository` and `StaticArticleRepository`, which map the records to domain entities; article bodies stay HTML files imported at build time. Verify: unit tests map every record, and the rendered homepage, writing index and articles are unchanged (step 8.2).
- [x] 4.2 Add the browser adapters `LocalStorageThemePreferenceStore`, `MatchMediaSystemThemeSource`, `DocumentThemeSurface`, `NavigatorClipboardWriter`, `IntersectionSectionVisibilitySource` and `WindowScrollMetricsSource`, each tolerating missing or throwing browser APIs. Verify: unit tests against minimal fakes of the browser objects, and the interaction checks in step 8.2.
- [x] 4.3 Add `InMemoryThemePreferenceStore` and `FixedSystemThemeSource` for build-time rendering and tests. Verify: the use-case tests run on them.
- [x] 4.4 Move RSS formatting into `RssFeedPresenter`. Verify: `feed.xml` is byte-identical to the previous build.

## 5. Presentation

- [x] 5.1 Add `Observable` and `ViewModel` (state, subscribe, `start`, `dispose`) and the formatters `DateFormatter` and `PageMetadataFactory` under `src/presentation`. Verify: unit tests for notification, disposal and every formatted date and metadata field.
- [x] 5.2 Add the page view models `HomeViewModel`, `WritingViewModel`, `ArticleViewModel`, `PrivacyViewModel` and `NotFoundViewModel`, which expose ready-to-render view state. Verify: unit tests for each view state.
- [x] 5.3 Add the interaction view models `ThemeToggleViewModel`, `NavigationViewModel`, `ReadingProgressViewModel`, `TableOfContentsViewModel` and `CopyLinkViewModel`, whose commands call use cases and ports only. Verify: unit tests with fake ports, including the unresolved first state that keeps hydration identical.
- [x] 5.4 Port the React components and pages to TypeScript views under `src/presentation/react`, one component per file named after it, bound through `useViewModel` (`useSyncExternalStore`), with no formatting, filtering or browser access in a view. Verify: rendered HTML matches the previous build (step 8.2).
- [x] 5.5 Add the static-page DOM bindings `ThemeToggleBinding`, `MenuBinding` and `ReadingBinding` under `src/presentation/dom`, driving the same interaction view models through the existing `.theme-toggle`, `.home-menu` and reading-tool markup. Verify: interaction checks on a game page, a product notice, 2048, Involute and the résumé shell (step 8.2).

## 6. Composition and entries

- [x] 6.1 Add `ServerComposition`, `BrowserComposition` and `StaticPagesComposition` under `src/composition`, and an island registry mapping each island name to its view and view-model factory. Verify: the conformance test finds adapter imports only in composition and entry files.
- [x] 6.2 Replace the entries with `src/entry/server.tsx`, `src/entry/client.tsx` and `src/entry/static-pages.ts`; build the static-page bootstrap to `/assets/site.js` with a second Vite build that does not include React; delete `site/assets/site.js` and make `scripts/build.py` publish the built file and refuse a `site/assets/site.js`. Verify: build and site check pass, `/assets/site.js` contains no React, and the browser console shows no hydration warning.

## 7. Quality gates

- [x] 7.1 Add the architecture conformance test (`web/test/architecture`). Verify: in a scratch copy, a domain file importing a view model and a view model importing a browser adapter each make it fail with the file and import named.
- [x] 7.2 Add the résumé provenance test (`web/test/content`). Verify: in a scratch copy, changing a homepage figure to a value absent from `resume.html` makes it fail, while article dates and reading times are ignored.
- [x] 7.3 Make CI install the pinned OpenSpec CLI (`npm ci --prefix tools/openspec --ignore-scripts`), validate specs and changes, and run `npm run check --prefix web` before the project suites and the build. Verify: workflow file review and a local run of each command.

## 8. Documentation and verification

- [x] 8.1 Describe the layers, the dependency rule, the composition roots and the commands in `README.md`, `CLAUDE.md` and `openspec/config.yaml`. Verify: the commands in the docs run as written.
- [x] 8.2 Verify behaviour parity: build before and after, compare every rendered page and `feed.xml` (ignoring asset fingerprints), run the theme, menu, reading-progress, table-of-contents and copy-link interaction checks in a browser, and run `python3 scripts/check.py --check-js`, the web unit tests and every project test suite. Verify: all pass, and any markup difference is explained and intentional.

## 9. Review fixes

- [x] 9.1 Close the purity gaps the review found: type-check the inner layers again without the DOM library (`web/tsconfig.inner.json`), and make the conformance test fail on browser globals outside browser adapters, composition and entries; views that sort, filter, format, construct or build strings; comments that switch type checking off; symbolic links; glob imports outside composition and entries (resolving a glob's `base`); and object literals holding methods. Verify: each rule has a self-test, and the review's mutations (a DOM call in a view model, `globalThis.localStorage` in the domain, sorting and date formatting in a view, `window.localStorage` in a view, a glob with `base`, a symlinked adapter, `@ts-nocheck`, `@ts-expect-error`, an entry exporting methods) each fail `npm run check --prefix web`.
- [x] 9.2 Move the page copy into content records (`homePage`, `writingPage`, `notFoundPage`, `brand`, and the privacy notice's titles and descriptions), expose it as view state, build page metadata from it, check the provenance of the records and of what `HomeViewModel` and its metadata render, require the homepage views to hold no figure, and add a content consistency test. Verify: rendered pages unchanged (step 8.2); a figure added to the metadata, the skills record, a view model, a JSX attribute or a JSX string, or a module count its caption does not state, each fails `npm run check --prefix web`, while a résumé passage mentioning 2026 does not.
- [x] 9.3 Give each island a typed input that `Islands` writes and reads back, open `IslandRegistry` to new islands (`register`, used by `SiteIslands`), keep `ServerComposition` to construction (page descriptors from the page view models, `PageRenderer`, `IslandRenderer`, `ReadableMarkup`, the privacy notice through `GetPrivacyNotice`, the feed through `RssFeedPresenter`), and keep `prerender.mjs` to file I/O. Verify: unit tests for the island contract, the registry, the readable markup and the factories; a misread island key fails `npm run check --prefix web`; rendered pages unchanged (step 8.2).
- [x] 9.4 Separate the theme's rules from its looks (`ThemeName` without colours, `ThemePalette` checked against `site/assets/site.css`, `ThemeBootScript` in the browser adapters, `FollowSystemTheme` for system changes); own every address in `SiteRoutes` (no `Article.path`); format article dates and reading times in `ArticleSummaryFormatter` from the article's shown date; remove members nothing uses. Verify: unit tests; a drifted palette and a use case that ignores a saved choice each fail `npm run check --prefix web`; the static pages behave as the baseline (step 8.2).
- [x] 9.5 Commit a browser smoke check of the built site (`web/smoke`, `npm run smoke --prefix web`), run it in CI after the site check, and make `npm run check` fail when no test or gate suite ran. Verify: the smoke check passes on the build; a view-model hook that never starts, a static-pages entry that never starts, a contents island that is never compact and a header island that ignores its page each pass the build and site check but fail the smoke check; a changed test suffix and a removed gate suite fail `npm run check --prefix web`.
- [x] 9.6 Build `/assets/site.js` from only the theme, menu and reading view models and the browser adapters they need. Verify: 10,702 bytes (3,643 gzipped), down from 14,784 (4,940), with identical static-page behaviour (step 8.2).
