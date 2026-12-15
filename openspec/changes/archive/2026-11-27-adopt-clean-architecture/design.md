# Design

## Context

See proposal.md for the motivation. The web package (`web/`) renders the portfolio pages at build
time with React 19 and Vite, and hydrates small interactive islands in the browser. Static pages
(games, 2048, Involute, the app pages) cannot load React, so they currently run a separate
hand-written script with the same theme, menu and reading logic. Node 24 runs TypeScript test files
natively by stripping types, which supports only erasable syntax (no enums, namespaces or
constructor parameter properties).

## Goals / Non-Goals

**Goals:**
- A dependency rule that a test can check: inner layers never import outer ones.
- View models that own all page and interaction state, testable without React or a DOM.
- One implementation of each behaviour, shared by the React islands and the static pages.

**Non-Goals:**
- A dependency-injection framework or a runtime state library; plain constructors and a small
  observable base class are enough.
- Reworking the Python build scripts or generators.

## Decisions

### Layers and folders

| Layer | Folder | Contains | May import |
| --- | --- | --- | --- |
| Domain | `src/domain/model`, `src/domain/repository` | Entities and value objects; repository interfaces | Domain only |
| Application | `src/application/usecase`, `src/application/port`, `src/application/model` | Use cases, ports for platform services, use-case outputs | Domain |
| Adapters | `src/adapters/content`, `src/adapters/browser`, `src/adapters/memory`, `src/adapters/feed` | Repository and port implementations, content records, the RSS presenter | Application, domain, platform APIs |
| Presentation | `src/presentation/common`, `src/presentation/viewmodel` | Observable base, view models, view-state and page-copy types, formatters, routes, page layouts, theme palette, island contract | Application, domain |
| Views | `src/presentation/react`, `src/presentation/dom` | React views and the static-page DOM bindings | Presentation (view models, view state) only |
| Composition | `src/composition` | The only code that picks implementations | Everything |
| Entries | `src/entry` | Server render, island hydration, static-page bootstrap | Composition, views |

Alternative considered: feature folders (home, writing, theme) with layers inside each. Rejected for
now because the site has few features and the layer rule is simpler to check across four folders.

Entries may import adapters only for what only the bundler can load (`entry/server.tsx` imports the
article and privacy HTML with `?raw` and `import.meta.glob`); only composition roots and entries may
glob-import at all. Only browser adapters, composition roots and entries may use browser globals.

### Domain types

`CalendarDate` and `Period` (value objects with validation and ordering), `ModuleFootprint`
(created/owned versus total modules, rejecting impossible counts and a caption that states other
counts), `Link`, `AchievementGroup`, `Role`, `Project`, `ArticleSection`, `Article` (its publication
day, and the date it shows: that day, or its month or year), `Skill`, `Profile`, `PlatformLayer`,
`PlatformStack`, `PrivacyNotice` and `NoticeSection` (the website notice, dated to the day), `ThemeName`
(a class with exactly two instances, so it can own `opposite`; how a theme looks is presentation's)
and `ThemePreference` (explicit choice or none, resolved against the system theme).
`PortfolioRepository`, `ArticleRepository` and `PrivacyNoticeRepository` are the domain's repository
interfaces. Where a page is published is not the domain's: `Article` has no address.

### Use cases and ports (application)

| Use case | Depends on (ports) |
| --- | --- |
| `GetPortfolioOverview`, `GetProfile` | `PortfolioRepository` |
| `ListArticles`, `FindArticle` | `ArticleRepository` |
| `GetPrivacyNotice` | `PrivacyNoticeRepository` |
| `ResolveTheme`, `FollowSystemTheme` | `ThemePreferenceStore`, `SystemThemeSource` |
| `ToggleTheme` | `ThemePreferenceStore` |
| `CopyText` | `ClipboardWriter` |

`FollowSystemTheme` reports the system's theme while no choice is saved, so the rule that a saved
choice outranks the system lives in the application layer, not in a view model. Interaction view
models depend on use cases and on three ports: `ThemeSurface` (applies the theme to the document),
`SectionVisibilitySource` (which page section is in view) and `ScrollMetricsSource` (how far through a
reading column the visitor is). Each port is a small interface with one job (interface segregation).

### Adapters

- Content: `StaticPortfolioRepository` and `StaticArticleRepository` map plain content records (one
  exported constant per file) to domain entities; article bodies stay HTML imported at build time.
- Content also holds the pages' own copy (`homePage`, `writingPage`, `notFoundPage`, `brand`
  records): composition passes it to the page view models, typed by presentation-side copy
  interfaces, so no view holds page content or figures; views keep only the interface's fixed
  labels (Menu, On this page, By). Page copy is not a domain concept, so it does not pass through a
  repository. Its titles and descriptions are written by hand and checked against the profile and
  experience records, rather than generated from sentence fragments.
- Browser: `LocalStorageThemePreferenceStore`, `MatchMediaSystemThemeSource`, `DocumentThemeSurface`
  (given the presentation's palette), `NavigatorClipboardWriter`, `IntersectionSectionVisibilitySource`,
  `WindowScrollMetricsSource`, and `ThemeBootScript`, the head script that applies a saved theme
  before the first paint (the boot-time form of the store and the surface).
- Memory: `InMemoryThemePreferenceStore`, `FixedSystemThemeSource` and the other in-memory ports for
  build-time rendering and tests (Liskov substitution: they satisfy the same ports as the browser
  adapters).
- Feed: `RssFeedPresenter` presents the articles `ListArticles` gives as RSS 2.0, at the addresses
  `SiteRoutes` gives.

### MVVM

`Observable<S>` holds immutable state and notifies subscribers; `ViewModel<S>` adds `start()` and
`dispose()` for subscriptions. View models: `HomeViewModel`, `WritingViewModel`, `ArticleViewModel`
(one per article, from `ArticleViewModelFactory`), `PrivacyViewModel` and `NotFoundViewModel`
(build-time page state; each also describes its page: address, output file, stylesheets, body class
and metadata), plus `ThemeToggleViewModel`, `NavigationViewModel`, `MenuViewModel`,
`ReadingProgressViewModel`, `TableOfContentsViewModel` and `CopyLinkViewModel` (interaction state and
commands). `DateFormatter`, `ArticleSummaryFormatter` and `PageMetadataFactory` produce display
strings and metadata; `SiteRoutes` owns every address, `PageLayouts` each kind of page's stylesheets,
`ThemePalette` the theme colours (a test compares them with `site/assets/site.css`) and `Islands` the
islands' names and published input, written and read back by the same class. React views bind
through `ViewModelHook.useViewModel` (`useSyncExternalStore`) and call commands; they never compute,
format or touch the browser. The static pages bind the same theme, menu and reading view models
through `ThemeToggleBinding`, `MenuBinding` and `ReadingBinding`.

### Composition and hydration

`ServerComposition` builds view models with memory adapters, so the first render on the server and
in the browser is identical (theme state starts unresolved; the toggle stays hidden until `start()`).
It only constructs and connects: each page view model describes its page, `PageRenderer` writes the
document (through `ReadableMarkup`, which keeps islands byte-exact) and `IslandRenderer` the islands.
`BrowserComposition` swaps in browser adapters for hydrated islands; `StaticPagesComposition` builds
only the theme, menu and reading view models and the four browser adapters they need, so
`/assets/site.js` carries nothing else. `IslandRegistry.register(name, reader, factory)` keeps the
registry closed to modification and open to new islands; `SiteIslands` registers the site's four, so
adding an island changes neither the registry nor the hydration entry (open-closed).

### Build output

The static-page bootstrap compiles to `/assets/site.js` (a fixed name, no hash) through a second Vite
build without React; `site/assets/site.js` is removed and `scripts/build.py` refuses it as a
React-owned route. `npm run check` runs `tsc --noEmit` (strict, `erasableSyntaxOnly`) and the unit tests;
`npm run build` runs the check before building.

### Enforcement

- Architecture conformance test: scans imports per layer and fails on any import the table above
  does not allow; also checks that domain, application, adapter and presentation files export a
  single named type (or a single data constant for content records) named after the file, and no
  free functions (an object literal holding methods counts as one). It also fails on browser globals
  outside browser adapters, composition and entries; on a view that sorts, filters, formats,
  constructs or builds strings; on `@ts-nocheck`, `@ts-ignore` and `@ts-expect-error`; on symbolic
  links; and on glob imports outside composition and entries (resolving a glob's `base`).
- A second type check (`tsconfig.inner.json`) compiles domain, application, presentation and the
  content, memory and feed adapters without the DOM library, so browser APIs there do not compile.
- Résumé provenance test: every figure in the homepage's records (experience, platform stack,
  projects, skills, page copy) and in what `HomeViewModel` and its metadata render must appear in
  the résumé's default view, scoped to the company for role and stack figures; the homepage views'
  own text may hold no figure. Article dates and reading times, and the footer's build year, are
  exempt. A content test checks that the copy names the profile's name, job title, city and every
  company, so it cannot drift from the facts.
- `npm run check` fails when no test ran or when the architecture or provenance suite did not run
  (`test/TestRunGuard.ts`, a `node --test` reporter).
- Browser smoke check (`web/smoke`, `npm run smoke`, run in CI after the site check): serves `dist/`
  and drives headless Chrome over the DevTools protocol with no added dependency. It fails on a
  console error or hydration warning, an island published under an unknown name or with the wrong
  input, a missing or extra contents list, an unmarked current page, or a theme, menu or reading
  tool that does not work on the React or static pages.

## Risks / Trade-offs

- [Native type stripping rejects some TypeScript syntax] → `erasableSyntaxOnly` makes the compiler
  reject it first; fields are declared explicitly instead of constructor parameter properties.
- [Many small files] → Mirrors the owner's one-type-per-file convention; folders keep them findable.
- [Hydration mismatch if server and browser view models start differently] → Both start unresolved;
  the existing browser interaction and console checks run before completion.
- [TypeScript 7 is the native compiler] → Pin the exact version; fall back to the last 6.x release if
  an option the design relies on is unsupported.
- [Shared view models cost the static pages more script] → `/assets/site.js` is about 10.7 KB (3.6 KB
  gzipped), against 4.0 KB (1.5 KB) for the hand-written script it replaces; it is loaded with
  `defer`. Accepted as the price of one tested implementation of each behaviour.
- [Tests are not type-checked] → Type-checking `web/test` and `web/smoke` needs `@types/node`, a new
  development dependency this change does not add; they type-check cleanly with it, and adding it
  with a `tsconfig.test.json` in `npm run check` is a follow-up for the owner.
- [Copy written by hand can drift from the facts] → The content consistency and provenance tests;
  matching each figure with the noun it counts was tried and rejected, because legitimate
  paraphrases of the résumé (11 of 69 figures) would fail it.

## Migration Plan

Introduce the toolchain and tests first, then domain, application and adapters, then view models,
then port the existing views and the static-page script, and finally switch the build and CI gates
on. Each step keeps `python3 scripts/build.py` and `python3 scripts/check.py --check-js` green, so a
rollback is a revert of the latest step. The visual redesign then replaces views and styles only.
