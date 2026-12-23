## ADDED Requirements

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

The résumé provenance test SHALL fail when a figure in the homepage's experience, platform, project, skill or page-copy records, or in what the homepage's view model and metadata render, does not appear in the default view of `projects/resume/src/resume.html`, and when a homepage view writes a figure in its own text. It SHALL ignore article dates and reading times and the footer's build year.

#### Scenario: Homepage figure missing from the résumé
- **WHEN** a figure in the homepage's experience, platform or project records is changed to a value that `projects/resume/src/resume.html` does not contain
- **THEN** the provenance test fails, naming the figure and the record it appears in

#### Scenario: Figure added outside the records
- **WHEN** a homepage view's text or attributes, or the homepage's view model or metadata, states a figure that the résumé's default view does not
- **THEN** the provenance test fails, naming the figure and where it appears

#### Scenario: Article dates are not résumé figures
- **WHEN** an article record carries a publication date or reading time
- **THEN** the provenance test does not require it to appear in the résumé

Verified by: [web/test/content](../../../web/test/content) (provenance and content consistency tests).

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

## MODIFIED Requirements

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
