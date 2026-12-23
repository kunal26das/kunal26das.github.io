# Site Build Specification

## Purpose

Defines how `scripts/build.py` assembles the portfolio into `dist/`, how `scripts/check.py` validates that output, and how the CI workflow tests, builds and deploys it to GitHub Pages. Page content and design, the separately deployed `/startup/`, `/yify/` and `/multidex/` sites themselves, and the page-specific rules the check also enforces (the protected-address list, the shared main navigation, the product pages' canonical, heading and indexing rules with their homepage and Google Play links, and Touché's policy links) are outside this capability.

## Requirements

### Requirement: Generator checks pass before a build

`scripts/build.py` SHALL run the Bounty and Multidex generator checks before it validates any other input, and SHALL stop without rendering the React pages or touching `dist/` when a generated product or notice page, or a Bounty sitemap entry, is missing or differs from what its generator renders, when Bounty's notice snapshot or website icons no longer match their recorded hashes, or when a generator rejects its inputs.

#### Scenario: Stale generated page
- **WHEN** a Bounty or Multidex page under `site/`, or a Bounty entry in `site/sitemap.xml`, is missing or differs from what its generator renders from the checked-in content
- **THEN** the build exits unsuccessfully and leaves the previous `dist/` in place, listing the stale files of the first generator that fails (Bounty is checked before Multidex) and reporting a stale Bounty sitemap entry as `site/sitemap.xml`

#### Scenario: Snapshot or icon changed without provenance
- **WHEN** Bounty's notice snapshot or one of its website icons no longer matches the SHA-256 recorded for it
- **THEN** the build exits with a provenance error before its route and input checks, without touching `dist/`

#### Scenario: Generator rejects its inputs
- **WHEN** an app's content declares an unsupported schema, changes its five notice routes or gives a Google Play address that does not match its app identifier, or a Multidex icon file is missing
- **THEN** the build exits with that generator's error before its route and input checks, without touching `dist/`

#### Scenario: Pages are current
- **WHEN** every generated page and Bounty's sitemap entries match the generators' output
- **THEN** the build continues to its route and input checks

Verified by: [scripts/build.py](../../../scripts/build.py) (runs both generator checks before anything else); [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (`--check` validates the content, then compares the rendered pages, and Bounty's sitemap entries, with the files on disk; Bounty's also verifies its snapshot and icon hashes).

### Requirement: Web source passes its quality gates before rendering

Before it renders any page, the web build SHALL type-check the web source with strict compiler settings, type-check its inner layers again without the browser's type library, and run its unit, architecture conformance and résumé provenance tests. When any of them fails, `scripts/build.py` SHALL stop with that gate's report and leave the previous `dist/` unchanged.

#### Scenario: Type error
- **WHEN** a web source file no longer type-checks
- **THEN** the build exits with the compiler's error before rendering, and the previous `dist/` is unchanged

#### Scenario: Failing unit test
- **WHEN** a domain, use-case or view-model unit test fails
- **THEN** the build exits naming the failing test, and the previous `dist/` is unchanged

#### Scenario: Browser API in an inner layer
- **WHEN** a domain, application or view-model file uses `document`, `window` or another browser API
- **THEN** the inner type check fails with the compiler's error before rendering

#### Scenario: All gates pass
- **WHEN** the source type-checks and every test passes
- **THEN** the build renders the pages and continues assembling `dist/`

Verified by: `npm run check --prefix web` (`tsc --noEmit` with [web/tsconfig.json](../../../web/tsconfig.json) and with [web/tsconfig.inner.json](../../../web/tsconfig.inner.json), which covers the domain, application, presentation and the content, memory and feed adapters, then `node --test` over `web/test`); [scripts/build.py](../../../scripts/build.py) (runs the web build, whose first step is the check).

### Requirement: Test gates cannot vanish

The web check SHALL fail when no test ran, or when the architecture conformance or résumé provenance suite reported no test, so that renaming the test folder or a test file cannot let the build pass without its gates.

#### Scenario: Tests missing
- **WHEN** the test pattern matches no test file, or the architecture conformance or résumé provenance suite is renamed or removed
- **THEN** the check fails, naming the missing gate, instead of passing without it

Verified by: [web/test/TestRunGuard.ts](../../../web/test/TestRunGuard.ts) (a `node --test` reporter that `npm run check --prefix web` runs).

### Requirement: Web source dependencies point inward

The architecture conformance test SHALL fail when a web source file imports from a layer that its own layer may not depend on. Domain files may import only domain files; application files only application and domain files; adapters only application, domain and platform APIs; view models only presentation, application and domain files; views only view models and view-state types. Only composition roots and entry points may import adapters or glob-import files.

#### Scenario: Inner layer imports an outer one
- **WHEN** a domain file imports from the presentation layer
- **THEN** the conformance test fails, naming the importing file and the forbidden import

#### Scenario: Implementation chosen outside a composition root
- **WHEN** a view model or a view imports a browser or content adapter, directly or through a glob
- **THEN** the conformance test fails, naming the importing file and the adapter

Verified by: [web/test/architecture](../../../web/test/architecture) (conformance test).

### Requirement: Only adapters reach the browser and views only render

The conformance test SHALL fail when a file other than a browser adapter, composition root or entry point uses a browser global, when a view sorts, filters, formats, constructs an object or builds a string, when a source file switches type checking off, and when a source file is a symbolic link.

#### Scenario: Browser reached outside an adapter
- **WHEN** a view, view model or domain file uses a browser global such as `window`, `localStorage` or `globalThis`
- **THEN** the conformance test fails, naming the file, the global and its line

#### Scenario: View computes what it shows
- **WHEN** a React view or DOM binding sorts or filters a list, formats a date or number, constructs an object or builds a string
- **THEN** the conformance test fails, naming the file, the call and its line

#### Scenario: Type checking switched off
- **WHEN** a source file contains `@ts-nocheck`, `@ts-ignore` or `@ts-expect-error`
- **THEN** the conformance test fails, naming the file and the line

Verified by: [web/test/architecture](../../../web/test/architecture) (conformance test).

### Requirement: Each web source file holds one named owner

The conformance test SHALL fail when a domain, application, adapter or view-model file exports anything other than one named type, or one content constant, named after the file, or when it exports a free function. Each view file SHALL export one component named after the file.

#### Scenario: File holds more than its named owner
- **WHEN** a domain, application, adapter or view-model file exports a second type or a free function
- **THEN** the conformance test fails, naming the file and the extra export

#### Scenario: View file with a second component
- **WHEN** a view file exports two components
- **THEN** the conformance test fails, naming the file

Verified by: [web/test/architecture](../../../web/test/architecture) (conformance test).

### Requirement: Homepage figures are checked against the résumé

The résumé provenance test SHALL fail when a figure in the homepage's experience, platform, project, skill or page-copy records, or in what the homepage's view model and metadata render, does not appear in the full view of `projects/resume/src/resume.html` (every role, including those the résumé hides by default), and when a homepage view writes a figure in its own text. It SHALL ignore article dates and reading times and the footer's build year.

#### Scenario: Homepage figure missing from the résumé
- **WHEN** a figure in the homepage's experience, platform or project records is changed to a value that `projects/resume/src/resume.html` does not contain
- **THEN** the provenance test fails, naming the figure and the record it appears in

#### Scenario: Figure added outside the records
- **WHEN** a homepage view's text or attributes, or the homepage's view model or metadata, states a figure that the résumé's full view does not
- **THEN** the provenance test fails, naming the figure and where it appears

#### Scenario: Article dates are not résumé figures
- **WHEN** an article record carries a publication date or reading time
- **THEN** the provenance test does not require it to appear in the résumé

Verified by: [web/test/content](../../../web/test/content) (provenance and content consistency tests).

### Requirement: Routes owned elsewhere cannot be shadowed

Before rendering or replacing `dist/`, `scripts/build.py` SHALL refuse to build when `site/` holds a path another source publishes: the React build's `index.html`, `404.html`, `feed.xml`, `blog`, `privacy`, `assets/js` and `assets/site.js`; the project and DOOM routes `games`, `2048`, `resume`, `involute` and `doom`; or the separately deployed `startup`, `yify` and `multidex` sites. While assembling, it SHALL stop when a rendered file and a `site/` file share a path.

#### Scenario: Folder for a separately deployed site
- **WHEN** `site/startup/`, `site/yify/` or `site/multidex/` exists
- **THEN** the build exits, explaining that the folder would shadow the separately deployed project site, and the previous `dist/` is unchanged

#### Scenario: File at a React-rendered route
- **WHEN** `site/blog/`, `site/privacy/`, `site/feed.xml` or `site/assets/js/` exists
- **THEN** the build exits and tells the maintainer to edit the React source instead

#### Scenario: Hand-written static-page script
- **WHEN** `site/assets/site.js` exists
- **THEN** the build exits and tells the maintainer that the static pages' script is built from the web source

#### Scenario: Folder at a project or DOOM route
- **WHEN** `site/resume/` or `site/doom/` exists
- **THEN** the build exits, explaining that the folder must not shadow the separately managed route

#### Scenario: Product folder beside a separately deployed site
- **WHEN** `site/multidex-app/` holds Multidex's product and notice pages
- **THEN** the build accepts it, because only `/multidex/` belongs to the separately deployed Multidex web app

#### Scenario: Rendered file collides with site/
- **WHEN** the React build emits a file outside the guarded routes and `site/` has a file at the same path
- **THEN** the build stops with an error naming that path; the previous `dist/` has already been deleted, so `dist/` is left incomplete until the next successful build

Verified by: [scripts/build.py](../../../scripts/build.py) (route guards before rendering; collision check while copying the rendered pages).

### Requirement: Each build recreates the output from its sources

After its input checks pass, `scripts/build.py` SHALL render the React pages and the static pages' script, delete the previous `dist/`, and recreate it from `site/` (copied unchanged, hidden files included), the rendered output, the allow-listed project files, the DOOM artifact at `doom/` and an empty `.nojekyll` file. It SHALL stop before deleting `dist/` when npm or the web dependencies are missing, or when a quality gate or rendering fails.

#### Scenario: Successful build
- **WHEN** a maintainer runs `python3 scripts/build.py` with current generated pages, valid inputs and installed web dependencies
- **THEN** `dist/` contains the `site/` files including `.well-known/`, the rendered home, writing, article, privacy and 404 pages with their client script, `/assets/site.js`, `feed.xml`, the project files, `doom/` and `.nojekyll`, and the build prints how many files it wrote

#### Scenario: Removed source
- **WHEN** a file published by an earlier build no longer exists in any source
- **THEN** it is absent from the new `dist/`, because the previous output is deleted before assembly and the React pages are rendered afresh on every build

#### Scenario: npm unavailable
- **WHEN** `npm` cannot be found on the path
- **THEN** the build stops with a message that Node.js 22.18 or later is required to check and render the web source (the build does not check the installed version), and the previous `dist/` is unchanged

#### Scenario: React dependencies not installed
- **WHEN** the web dependencies have not been installed, so their `node_modules` folder is absent
- **THEN** the build stops and asks the maintainer to run `npm ci --prefix web` first, leaving the previous `dist/` unchanged

#### Scenario: Rendering fails
- **WHEN** a quality gate fails, or the React build exits unsuccessfully or produces no homepage or no static pages' script
- **THEN** the build stops before the previous `dist/` is deleted

Verified by: [scripts/build.py](../../../scripts/build.py) (pre-flight errors and assembly order); [scripts/check.py](../../../scripts/check.py) (validates the assembled output, including the required publishing files).

### Requirement: Only allow-listed project files are published

`scripts/build.py` SHALL publish only an allow-list from `projects/`: the résumé's generated `index.html`; Involute's `index.html`, `explorer.html`, `styles.css`, `geometry.js`, `explorer.js`, `og-image.jpg`, `robots.txt` and `sitemap.xml`; and the listed pages, styles, scripts and licence notices of 2048 and the game collection. A missing allow-listed entry SHALL stop the build, and `scripts/check.py` SHALL fail when a published project differs from its allow-list or sources.

#### Scenario: Authoring files stay out
- **WHEN** `projects/resume/` holds its source, export tools and self-tests, and `projects/involute/` holds its original calculator files, CAD drawings and tests
- **THEN** `dist/resume/` contains only `index.html` and `dist/involute/` only its eight listed files

#### Scenario: Listed folder
- **WHEN** an allow-list entry is a folder, such as 2048's `js` folder or a game's folder in the collection
- **THEN** every file beneath it is published at the same relative path

#### Scenario: Allow-listed file missing
- **WHEN** an allow-listed file such as `projects/involute/geometry.js` does not exist
- **THEN** the build exits with "Missing build input" naming the file, before replacing `dist/`

#### Scenario: Published project drifts
- **WHEN** a project folder in `dist/` gains a file outside its allow-list, loses an allow-listed file, or holds a file whose bytes differ from its source
- **THEN** `scripts/check.py` fails for that project

Verified by: [scripts/build.py](../../../scripts/build.py) (the allow-list and the missing-input error); [scripts/check.py](../../../scripts/check.py) (each project's published file set and SHA-256 digests).

### Requirement: DOOM is published unchanged

`scripts/build.py` SHALL refuse to build without `doom-dist/index.html` and SHALL copy `doom-dist/` unchanged to `/doom/`. `scripts/check.py` SHALL fail when the published DOOM files differ from `doom-dist/` in name or content, when a required DOOM asset is missing, or when a WebAssembly or Compose runtime is published outside `/doom/`.

#### Scenario: Artifact missing
- **WHEN** `doom-dist/index.html` does not exist
- **THEN** the build exits before replacing `dist/`

#### Scenario: DOOM file changed or dropped
- **WHEN** the files under `dist/doom/` differ from `doom-dist/` in their names or in any file's SHA-256
- **THEN** the check fails, reporting a differing file list or an artifact changed during the build

#### Scenario: Required DOOM asset absent
- **WHEN** the published DOOM lacks `index.html`, `composeApp.js`, its `doom1.wad` game data or a `.wasm` file at the top of `/doom/`
- **THEN** the check fails

#### Scenario: Runtime outside DOOM
- **WHEN** a `.wasm` file or `composeApp.js` is published outside `/doom/`, or a page outside `/doom/` loads a script whose address contains `composeApp` or ends in `.wasm`
- **THEN** the check fails, because the former Compose portfolio runtime must not return

Verified by: [scripts/check.py](../../../scripts/check.py) (DOOM file list, SHA-256 digests, required assets and runtime confinement); [scripts/build.py](../../../scripts/build.py) (the `doom-dist/index.html` input check).

### Requirement: Local references and fragments resolve

`scripts/check.py` SHALL fail when a reference to the site itself does not resolve to a file in `dist/`, when its fragment names no element ID or anchor on the target page, or when a page repeats an ID or anchor name. It SHALL read references from `href`, `src`, `poster`, `action` and `srcset` attributes, `og:image` and `og:url` tags, CSS `url()` values, the web manifest, the feed and the sitemap, skipping other hosts and schemes and the `/startup/`, `/yify/` and `/multidex/` sites.

#### Scenario: Missing destination
- **WHEN** a page, stylesheet, manifest, feed or sitemap refers to one of the site's own paths, relative or absolute, that is not in `dist/`
- **THEN** the check fails with "missing local destination" for the referring file

#### Scenario: Folder address
- **WHEN** a reference names a folder in `dist/`, with or without a trailing slash, such as `/games/`
- **THEN** it resolves to that folder's `index.html`

#### Scenario: Missing fragment
- **WHEN** a link's fragment names no `id` or `<a name>` on the target page
- **THEN** the check fails with "missing fragment"

#### Scenario: Text fragment
- **WHEN** a link's fragment includes a `:~:text=` directive
- **THEN** only the part before the directive is checked as an element ID

#### Scenario: Skipped references
- **WHEN** a reference points to a host other than `kunal26das.github.io`, uses a scheme other than `http` or `https` (such as `data:`, `mailto:`, `tel:` or `javascript:`), or is a path under `/startup/`, `/yify/` or `/multidex/`
- **THEN** it is not checked against `dist/`

#### Scenario: Duplicate ID
- **WHEN** a value appears more than once among a page's element `id` attributes and `<a name>` anchors, including an anchor whose `id` and `name` are the same
- **THEN** the check fails with "duplicate element IDs", listing the repeated values

Verified by: [scripts/check.py](../../../scripts/check.py) (every built HTML page and stylesheet, the web manifest, the feed and the sitemap).

### Requirement: Discovery and verification files are valid

`scripts/check.py` SHALL fail when structured data, discovery files or required publishing files are missing or invalid: a JSON-LD block, JSON file or web manifest that does not parse; a missing or malformed `feed.xml` or `sitemap.xml`; a feed that lists an article link twice or a sitemap that repeats a URL; a built article that the feed or sitemap omits; a sitemap without `/privacy/` or a project page; or a required publishing file that is missing or differs from its `site/` source.

#### Scenario: Invalid structured data
- **WHEN** a page's `application/ld+json` block is not valid JSON
- **THEN** the check fails with "invalid JSON-LD" for that page

#### Scenario: Invalid manifest or JSON file
- **WHEN** a published `.json` file does not parse, or `site.webmanifest` does not parse or lacks its `start_url` or an icon's `src`
- **THEN** the check fails with "invalid JSON/manifest"

#### Scenario: Article missing from discovery
- **WHEN** an article is published under `/blog/<slug>/` but is absent from `feed.xml` or `sitemap.xml`
- **THEN** the check fails, naming the article and the file that omits it

#### Scenario: Repeated or missing entries
- **WHEN** the feed lists an article link twice, the sitemap repeats a URL, or the sitemap omits `/privacy/`, `/games/`, `/2048/`, `/resume/` or `/involute/`
- **THEN** the check fails

#### Scenario: Verification file altered
- **WHEN** `.well-known/assetlinks.json`, `ads.txt`, `app-ads.txt`, the search-verification page `google03573044e28217e9.html`, `robots.txt` or `site.webmanifest` is missing from `dist/` or differs from `site/`, or `.nojekyll` is missing
- **THEN** the check fails, naming the publishing file

Verified by: [scripts/check.py](../../../scripts/check.py) (JSON-LD, JSON and manifest parsing; feed and sitemap structure and coverage; presence and SHA-256 of the publishing files).

### Requirement: Site check reporting and JavaScript syntax

`scripts/check.py` SHALL run against an existing build, report the failures of all its checks together, and exit unsuccessfully when any check fails. With `--check-js` it SHALL also syntax-check every published `.js` and `.mjs` file outside `/doom/` with Node.js, failing when Node.js is unavailable or reports an error.

#### Scenario: No build yet
- **WHEN** `dist/index.html` does not exist
- **THEN** the check stops and asks for `python3 scripts/build.py` to be run first

#### Scenario: Several failures
- **WHEN** more than one check fails
- **THEN** every failure is listed under "Static site checks failed" and the command exits unsuccessfully

#### Scenario: Clean build
- **WHEN** every check passes
- **THEN** the command reports how many HTML pages and local references it validated and exits successfully

#### Scenario: Script syntax error
- **WHEN** `--check-js` is given and a published script outside `/doom/` fails `node --check`
- **THEN** the check fails, naming the file with Node.js's error message

#### Scenario: DOOM bundle excluded
- **WHEN** `--check-js` is given
- **THEN** scripts under `/doom/` are not syntax-checked

#### Scenario: Node.js unavailable
- **WHEN** `--check-js` is given and `node` cannot be found
- **THEN** the check fails with "Node.js is required for --check-js"

Verified by: [scripts/check.py](../../../scripts/check.py) (the combined failure report and the `--check-js` option); [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) (CI runs the check with `--check-js`).

### Requirement: Built pages work in a browser

After the site check, CI SHALL serve the built `dist/` in headless Chrome and fail when a React page reports a console error, hydration warning or uncaught exception, when an island is published under an unknown name or with input its page does not give it, when a reading page lacks exactly one of each contents list, or when the current-page marks, theme toggle, menu or reading tools do not work on the React or static pages.

#### Scenario: Islands never start
- **WHEN** a change leaves the islands' view models unstarted, or the static pages' script never starts
- **THEN** the theme is not applied or the toggle stays hidden, and the smoke check fails, naming the page

#### Scenario: Island input misread
- **WHEN** the build publishes an island's input under one key and the browser reads another
- **THEN** the island's reader rejects the input or the page renders the wrong island, and the smoke check fails

#### Scenario: Working build
- **WHEN** every page hydrates cleanly and its tools work
- **THEN** the smoke check passes and CI goes on to upload the artifact

Verified by: [web/smoke](../../../web/smoke) (`npm run smoke --prefix web`); [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) (runs it after the site check).

### Requirement: CI verifies the site before deploying it

`.github/workflows/deploy.yml` SHALL run for pushes to `master`, pull requests targeting `master` and manual runs. Its build job SHALL install its pinned dependencies, validate the OpenSpec specs and changes, run the web check and the project test suites, build the site, run `scripts/check.py --check-js` and run the browser smoke check of the built pages. Only pushes to `master` and manual runs SHALL upload `dist/` and deploy it to GitHub Pages, and only after every earlier step passes.

#### Scenario: Pull request
- **WHEN** a pull request targets `master`
- **THEN** these steps run in order: install the web dependencies and the pinned OpenSpec CLI, validate the specs and changes, run the web check (type checks, unit, architecture and résumé provenance tests), the résumé self-tests and the Involute, 2048 and game-collection suites, build, run the site check and run the smoke check; nothing is uploaded or deployed

#### Scenario: Push to master
- **WHEN** every step passes on a push to `master`
- **THEN** `dist/`, including hidden files such as `.well-known/` and `.nojekyll`, is uploaded as the Pages artifact and the deploy job publishes it to the `github-pages` environment

#### Scenario: Failing step
- **WHEN** spec validation, a type check, a test suite, the build, the site check or the browser smoke check fails
- **THEN** the build job stops at that step and the deploy job does not run

#### Scenario: Clean dependency install
- **WHEN** the build job installs the web dependencies and the OpenSpec CLI
- **THEN** it uses Node.js 24 and installs exactly what each lockfile records, without running package install scripts

#### Scenario: Least privilege
- **WHEN** the workflow runs
- **THEN** the build job can only read repository contents and does not keep checkout credentials, and only the deploy job may write to Pages and request an ID token

#### Scenario: Superseded run
- **WHEN** a newer run starts for the same pull request or branch
- **THEN** the run in progress is cancelled

Verified by: manual review of [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) (triggers, step order, deploy conditions, permissions and concurrency; no automated check tests the workflow file itself).
