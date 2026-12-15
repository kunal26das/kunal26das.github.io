# kunal26das.github.io

My personal portfolio and engineering notebook at **https://kunal26das.github.io**.

The portfolio pages are React components, pre-rendered to static HTML when the site is built.
Every page is readable without JavaScript; small React "islands" hydrate only where a page is
interactive (the header's theme toggle, menu and section tracking, copy buttons and reading
tools). Product pages, games and the résumé are static files that share the same design system.

## Structure

```text
web/                     Web source for the portfolio pages (TypeScript and React, Vite, pre-rendered)
  src/domain/            Entities, value objects and repository interfaces
  src/application/       Use cases and the ports they depend on
  src/adapters/content/  Content records, article bodies, privacy text and their repositories
  src/adapters/          Browser and in-memory services, RSS presenter
  src/presentation/      View models, formatters, React views and the static pages' DOM bindings
  src/composition/       Composition roots (build, browser, static pages), the island registry
                         and the page and island renderers
  src/entry/             Server render, island hydration and the static pages' script
  test/                  Unit, architecture (test/architecture) and résumé provenance (test/content)
                         tests, run by npm run check before every build
  smoke/                 Browser smoke check of the built dist/ (npm run smoke)
  prerender.mjs          Writes each route, feed.xml and assets/site.js to web/dist/site
site/                    Static files published at the domain root
  assets/                Design system (site.css, home.css, writing.css, product.css),
                         fonts, images and social cards; /assets/site.js is built from web/
  touche/                Touché product page and history guide
  bounty/                Bounty product page, policies, support and deletion information
  multidex-app/          Multidex product page, policies, support and deletion information
  sitemap.xml, robots.txt, site.webmanifest, icons
  .well-known/           Android Digital Asset Links
  app-ads.txt, ads.txt   Publisher verification
projects/
  2048/                  Adapted 2048 game, browser assets and game-rule tests
  games/                 Tetris, chess, Flow Free, Tic-Tac-Toe and the game collection
  resume/                Résumé source, export tools and generated index.html
  involute/              Involute Explorer and original calculator files
scripts/
  build.py               Render the React pages and assemble dist/
  check.py               Validate the assembled site
  generate_bounty.py     Render Bounty pages and synchronize its sitemap entries
  generate_multidex.py   Render Multidex pages
  social_cards/          Render the link-preview cards (render.mjs and its HTML templates)
content/                 Approved notice snapshots and product copy for Bounty and Multidex
doom-dist/               Prebuilt DOOM, updated by its own repository's CI
openspec/                Behaviour specs (specs/) and proposed changes (changes/)
tools/openspec/          Pinned OpenSpec CLI that validates openspec/
```

## Web source architecture

`web/src` follows Clean Architecture with MVVM. Each folder belongs to one layer, and imports
point inward only:

| Layer | Folders under `web/src` | Holds | May import |
| --- | --- | --- | --- |
| Domain | `domain/model`, `domain/repository` | Entities, value objects, repository interfaces | Domain |
| Application | `application/usecase`, `application/port`, `application/model` | Use cases, the ports they need, their results | Application, domain |
| Adapters | `adapters/content`, `adapters/browser`, `adapters/memory`, `adapters/feed` | Content records and their repositories, browser and in-memory services, the RSS presenter | Adapters, application, domain |
| Presentation | `presentation/common`, `presentation/viewmodel` | View models, view state, page copy types, formatters, routes, layouts, the island contract | Presentation, application, domain |
| Views | `presentation/react`, `presentation/dom` | React views and the static pages' DOM bindings | Views, view models, view state |
| Composition | `composition` | The only code that chooses implementations | Every layer except entries |
| Entries | `entry` | Build render, island hydration, static-page bootstrap | Composition, views, adapters |

Only the composition roots and entries import adapters; `entry/server.tsx` does so only for the
article and privacy HTML, which only the bundler can import. There are three composition roots:

- `ServerComposition` (the build) picks the static content repositories and the memory ports,
  builds the use cases, factories and page view models on them, and pairs each page view model
  with its view. Each page view model describes its page (address, file, stylesheets, body class,
  metadata); `PageRenderer` writes the HTML and `IslandRenderer` the islands, which run on memory
  ports and render in their unresolved first state.
- `BrowserComposition` (`entry/client.tsx`) hydrates the same islands on browser ports.
- `StaticPagesComposition` (`entry/static-pages.ts`, built to `/assets/site.js`) binds the theme
  toggle, menu and reading view models to the static pages' markup, building only the browser
  adapters those need.

The pages' own copy (the homepage's, the writing index's and the 404 page's headings,
introductions, link labels, titles and descriptions, and the header brand) lives in content
records, so a redesign replaces views without retyping content, and the résumé provenance test sees
every figure. Views keep only the interface's fixed labels (such as Menu, On this page and By) and
hold no figures. `SiteRoutes`
owns every address, `PageLayouts` which stylesheets each kind of page loads, `ThemePalette` the
theme colours (checked against `site/assets/site.css`), and `Islands` the island names and the
JSON input each is created from, which the browser reads back with the same class. `SiteIslands`
registers each island's reader and view with an `IslandRegistry`, so adding an island changes
neither the registry nor the entries. Each file holds one named type, named after the file:
classes for entities, value objects, use cases, adapters, view models and formatters; interfaces
for ports, repositories, view state and copy; one constant per content record. Behaviour lives in
methods of named classes, never free functions, and each React view file exports exactly one
component. Views bind with `ViewModelHook.useViewModel` and only render view state. The
TypeScript is strict and uses erasable syntax only (no enums, namespaces, parameter properties or
decorators), so Node can run the tests by stripping types.

`npm run check --prefix web` type-checks `src/` twice, with `tsc --noEmit` and then the inner
layers without the DOM library (`web/tsconfig.inner.json`, so a browser API used there is a
compile error), then runs every test under `web/test` with `node --test`, failing if no test ran
or the gate suites below did not:

- unit tests for the domain, use cases, adapters, view models, formatters, DOM bindings and the
  composition classes that do not need React;
- the architecture conformance test (`web/test/architecture`), which parses `src/` with the
  pinned TypeScript compiler and fails, naming the file and the import or export, on an import the
  table above does not allow, an adapter imported or a file glob-imported outside composition and
  entries, a file without exactly one owner named after it, a free function, a view file with a
  second component, a browser global outside the browser adapters, composition and entries, a view
  that sorts, filters, formats or builds strings, a comment that switches type checking off, or a
  symbolic link;
- the résumé provenance test (`web/test/content`), which fails, naming the figure and its source,
  when a figure in the experience, platform-stack, project, skill or homepage copy records, or in
  what the homepage view model and its metadata render, is missing from the résumé's default view
  (`projects/resume/src/resume.html`, Wish and Flickerwall hidden), and when a homepage view writes a figure of its
  own. A role's figures must appear in what the résumé says about that company. Article dates and
  reading times, and the footer's year, are not résumé figures and are not checked. A content test
  checks that the page copy names the profile's name, job title and city and every company.

`scripts/build.py` runs the same check before it renders anything and leaves `dist/` unchanged
when it fails. After a build, `npm run smoke --prefix web` serves `dist/` and drives headless
Chrome (found at `CHROME_PATH` or the usual places) through what only the built pages can show:
every React page hydrates without a console error, each island is published under a registered
name and input, and the theme, menu and reading tools work on the React and static pages.

## Preview locally

You need Python 3 and Node.js 22.18 or later, which runs the web source's TypeScript tests with
its built-in type stripping. Install the web dependencies once:

```bash
npm ci --prefix web --ignore-scripts
```

Then build and preview:

```bash
python3 scripts/build.py
python3 scripts/check.py --check-js
python3 -m http.server 8080 --directory dist
```

Open **http://localhost:8080**. `scripts/build.py` runs the React build itself, so after editing
`web/` or `site/`, run it again and reload. `/resume/`, `/involute/`, `/2048/`, `/games/` and
`/doom/` are included in the assembled `dist/` preview.

The `/startup/`, `/yify/` and `/multidex/` project sites are deployed independently; their
root-relative links resolve on the live GitHub Pages domain, not this local server. The build
refuses a `site/` folder at any of those paths, because it would shadow the real deployment.

## Check and deploy

```bash
npm run check --prefix web
python3 scripts/build.py
python3 scripts/check.py --check-js
npm run smoke --prefix web
node --test projects/2048/tests/*.test.cjs
node --test projects/games/tests/*.test.cjs
node --test projects/involute/tests/geometry.test.cjs
```

The web check type-checks and tests the web source (see [Web source architecture](#web-source-architecture));
the build runs it again before rendering. Python checks the assembled pages, local links and
anchors, assets, discovery files, the protected app-policy addresses and that every copy of the
main navigation matches the homepage's. Node checks JavaScript syntax, runs the project
regression tests and, with headless Chrome, exercises the built pages.

The specs under `openspec/` are validated with the pinned OpenSpec CLI, with its usage telemetry
off as in CI:

```bash
npm ci --prefix tools/openspec --ignore-scripts
OPENSPEC_TELEMETRY=0 npm run --prefix tools/openspec validate
```

Project-specific checks and editing commands are documented in
[`projects/resume/README.md`](projects/resume/README.md),
[`projects/involute/README.md`](projects/involute/README.md),
[`projects/2048/README.md`](projects/2048/README.md) and
[`projects/games/README.md`](projects/games/README.md).

Pull requests targeting `master` run these checks in CI, in this order: OpenSpec validation, the
web check, the résumé self-tests, the Involute, 2048 and game-collection suites, the build, the
site check and the browser smoke check (`npm run smoke --prefix web`). A push to `master`, or a
manual run of `.github/workflows/deploy.yml`, also publishes `dist/` to GitHub Pages. Only the
deployment job has Pages and identity-token write permissions. The artifact includes hidden verification
files and only the website output, never repository configuration or local caches.

The résumé and Involute share this deployment. The build publishes the résumé's generated
`index.html` at `/resume/` and an explicit list of Involute web files at `/involute/`. Their
source tools, tests, original calculator artifacts and project configuration stay out of the
published output.

The adapted 2048 game is published at `/2048/` from `projects/2048/`. The Games collection at
`/games/` adds browser adaptations of Tetris, chess puzzles, Flow Free and Tic-Tac-Toe from
`kunal26das/game-algorithms`, retaining its Apache-2.0 license and contributor notices. Games are
linked from site footers, outside the main navigation and the homepage's project selection.

`doom-dist/` is copied unchanged to `/doom/`. It is produced by `kunal26das/doom` and can still
use Kotlin independently; do not edit its generated files in this repository.

## Editing content

- **Articles:** add the body to `web/src/adapters/content/article/<slug>.html` and an entry to
  `web/src/adapters/content/record/articles.ts`. The homepage list, the writing index, the
  article page and `feed.xml` are generated from that entry; add the URL to `site/sitemap.xml`,
  and render its social card with `node scripts/social_cards/render.mjs --only <slug>`, which
  writes `site/assets/images/social/<slug>.png` (1200 by 630).
- **Profile, experience and projects:** edit the records in `web/src/adapters/content/record/`
  (`profile.ts`, `experience.ts`, `platformStack.ts`, `apps.ts`, `experiments.ts`, `skills.ts`).
  The homepage's own words (hero, section introductions, About, contact, title and descriptions)
  are `homePage.ts`; the writing index's and the 404 page's are `writingPage.ts` and
  `notFoundPage.ts`; the header brand is `brand.ts`. The homepage is written for hiring managers.
  Take every figure from `projects/resume/src/resume.html` and follow the résumé's default view
  (Wish and Flickerwall stay hidden); the résumé provenance test fails the check when one is missing there. A
  role's module caption must state exactly its owned and total module counts. Keep the legacy
  `#work`, `#code` and `#journey` anchors, which the views own.
- **Privacy notice:** edit `web/src/adapters/content/privacy.html` and its record,
  `web/src/adapters/content/record/privacyNotice.ts` (titles, descriptions, contents and update date).
- **Résumé:** edit `projects/resume/src/`, then run `python3 projects/resume/src/build.py` to
  regenerate `projects/resume/index.html` before building the combined site.
- **Involute:** edit the web files in `projects/involute/`; retain the legacy `explorer.html`
  redirect and run its geometry checks before publishing.
- **2048 and the game collection:** edit `projects/2048/` or `projects/games/` and run their
  Node tests. Preserve the original attributions and licenses.

## Design system

The site has one visual system, shared by every page:

- **Type:** Bricolage Grotesque for headlines, titles and figures, Figtree for running text, and
  JetBrains Mono for code and version numbers. All are self-hosted, subset WOFF2 files under
  `site/assets/fonts/`, and every page that loads `site.css` preloads the first two. Headings track
  at −0.01em and figures at −0.025em; `scripts/check.py` fails on anything tighter, because the
  letters start to touch.
- **Colour:** flat, saturated tiles on a cool canvas (`#eef0f8` light, `#0b0e2a` dark), following
  the visitor's system setting until they choose. Each colour has one meaning:
  - each employer owns a family: Licious cobalt, Alle violet, Koo emerald, Powerplay pink;
  - a solid fill marks work I created, owned, built or ran (the platform stack and module grids),
    and a legend says so;
  - sky marks libraries, experiments and articles, and navy marks dark tiles, code and the footer;
  - lime marks a page's primary action and nothing else;
  - an app's own colour appears only on its product pages, so the homepage's app tiles are neutral;
  - cobalt `--signal` colours links in prose and the current item.

  The site uses no brown, amber, orange, tan or cream. `scripts/check.py` fails when a published
  stylesheet, script or inline style declares a warm colour; the résumé document's own design and
  DOOM are exempt. Keyboard focus is a white ring with an ink outline, so it shows on every tile.
- **Files:** `site/assets/site.css` holds the tokens, header, footer, buttons and reading
  layout; `home.css`, `writing.css` and `product.css` build on it. `/assets/site.js`, built from
  `web/src/entry/static-pages.ts`, gives static pages the same theme, menu and reading behaviour
  as the React islands, through the same view models.
- **Theme contract:** `localStorage["theme"]` holds an explicit `light` or `dark`; otherwise the
  system setting wins. `<html data-theme>` always carries the theme in effect, which the canvas
  games watch to redraw. The résumé shell follows the same contract.
- Pages that use the portfolio header (React pages, `/games/`, `/2048/`, Involute and the
  résumé shell) share one main navigation; `scripts/check.py` fails if a copy drifts.

Preserve keyboard access, visible focus, mobile layouts and reduced-motion behaviour.

## Touché product pages

`site/touche/` publishes Touché’s product page at `/touche/` and its practical
notification-history guide at `/touche/notification-history/`. They use the shared product
system (`site/assets/product.css`) in Touché's green; the homepage only links to the product page.

The pages link directly to the existing Google Play app. Touché’s privacy, purchase terms,
support and review-media URLs remain on `https://touche-84483.web.app`, and every Touché page
links to its privacy policy and terms; `scripts/check.py` fails if those links disappear. Keep
product claims aligned with the published app version and update both canonical URLs and the
root sitemap when adding pages.

## Bounty product page and notices

`/bounty/` introduces the Android shared-expense app and links to its public Google Play
listing. It describes the free core tools, optional Pro, and the current pause on Cloud
sharing. The homepage project directory links to it. Product copy lives separately in
`content/bounty/marketing.json`; it does not replace the approved policies.

The other five routes contain the approved privacy, terms, subscription, support and
account-deletion notices. Their canonical JSON is maintained by the Bounty application
project; an exact snapshot and its source revision/SHA-256 are checked in under
`content/bounty/`. This repository builds independently of that checkout. The generator
retains the approved headings and paragraphs, with the product header, footer and metadata
around them. Every page's footer links to all five notices.

To explicitly update the snapshot after a coordinated canonical-copy review:

```bash
python3 scripts/generate_bounty.py \
  --import-json /path/to/bounty/legal/content.json \
  --source-revision FULL_BOUNTY_COMMIT_SHA \
  --snapshot-date YYYY-MM-DD
python3 scripts/generate_bounty.py --check
python3 scripts/build.py
python3 scripts/check.py --check-js
```

Use the full commit containing those exact canonical bytes. The import copies bytes
without reformatting, records their SHA-256 and renders all five documents plus the product page.
To regenerate without updating canonical content, run `python3 scripts/generate_bounty.py`.
The normal site build checks generated-page parity, provenance and Bounty sitemap state before copying files.
Edit the generator or `site/assets/product.css` rather than hand-editing generated HTML.

The six final routes have unique canonical, Open Graph and Twitter metadata. Structured
data describes the app and each page without invented ratings, reviews or prices. The
generator maintains only the Bounty sitemap entries: the product page uses its marketing
update date, and the notices use their canonical content review date.

`isDraft: true` keeps visible draft notices and `noindex, follow` on all six pages and
removes their entries from the search sitemap. Publishing a draft preview
does not approve final legal terms, attest store declarations, enable cloud cleanup,
verify a monitored support process or promise account deletion. Email links only open
the visitor's email app. There are no tracking scripts, external fonts or request forms
in this area.

## Multidex notices

`/multidex-app/` holds Multidex's product page and its privacy, terms, subscription, support
and account-deletion notices, rendered by `scripts/generate_multidex.py` from
`content/multidex/`. The Multidex web app itself is a separate deployment at `/multidex/`.
Its sitemap entries are maintained by hand.

## Protected addresses

App stores and users rely on these addresses, so `scripts/check.py` fails the build if any is
missing: every Bounty and Multidex notice (`privacy/`, `terms/`, `subscriptions/`, `support/`,
`delete-account/`), both Touché pages, the portfolio privacy notice, `/resume/`, the games,
Involute and its `explorer.html` redirect, `.well-known/assetlinks.json`, `app-ads.txt` and
`ads.txt`.

## Compatibility

Page URLs, article anchors and query links remain valid. Old `?view=interactive` and
`?view=html` links show the current portfolio. The résumé retains `/resume/` and its layout,
theme and filtering query links. Involute retains `/involute/` and the
`/involute/explorer.html` redirect. A custom `404.html` points visitors, including app users
looking for a policy, to the right place.

## Assets

Bricolage Grotesque, Figtree and JetBrains Mono are bundled under the SIL Open Font License; see
`site/assets/fonts/OFL-BricolageGrotesque.txt`, `OFL-Figtree.txt` and `OFL-JetBrainsMono.txt`.
The homepage's app screenshots and icons in `site/assets/images/projects/` are resized copies of
the apps' own screenshots and icons. The link-preview cards (the site's and each article's under
`site/assets/images/`, Involute's `og-image.jpg` and Touché's `touche-card.png`) are rendered by
`node scripts/social_cards/render.mjs` from HTML templates set in the site's own fonts. The build
never runs it: re-run it after changing a template or a record that a card shows (an article's
title or subtitle, the hero, the roles), and commit the images it writes.
2048 is adapted from [Gabriele Cirulli's original game](https://github.com/gabrielecirulli/2048),
with its MIT license retained in `projects/2048/LICENSE.txt`.
