# Repository guidance

This repository publishes Kunal Das’s portfolio at https://kunal26das.github.io.
The portfolio pages are React components pre-rendered to static HTML (`web/`); everything
else is static HTML/CSS/JavaScript (`site/`, `projects/`). The former Kotlin/Compose portfolio
and its Gradle build have been removed; do not restore them to make website changes.

## Commands

```bash
npm ci --prefix web --ignore-scripts      # once, or after web/package-lock.json changes
npm run check --prefix web                # type checks, unit, architecture and résumé provenance tests
python3 scripts/build.py                  # runs the web check, renders the pages, then assembles dist/
python3 scripts/check.py --check-js
npm run smoke --prefix web                # the built dist/ in headless Chrome (CHROME_PATH if needed)
python3 -m http.server 8080 --directory dist
npm ci --prefix tools/openspec --ignore-scripts             # once, then:
OPENSPEC_TELEMETRY=0 npm run --prefix tools/openspec validate
```

Python assembles and checks the static output; Node type-checks and tests the web source, renders
the portfolio pages, exercises the built pages in headless Chrome and runs syntax checks and project
regression tests. CI validates the OpenSpec specs and verifies the portfolio and its merged projects
before deploying `dist/` on pushes to `master`.

## Web source architecture

- `web/src` is strict TypeScript in Clean Architecture layers.
  Imports point inward only: `domain/` (entities, value objects, repository interfaces) imports
  only the domain; `application/` (use cases, ports) imports the domain; `adapters/` (content
  records and repositories, browser and in-memory services, the RSS presenter) and
  `presentation/common` and `presentation/viewmodel` (view models, view state, copy types,
  formatters, `SiteRoutes`, `PageLayouts`, `ThemePalette`, the `Islands` contract) import the
  application and the domain; the views in `presentation/react` and `presentation/dom` import only
  view models and view state.
- Only the composition roots (`web/src/composition/`: `ServerComposition` for the build,
  `BrowserComposition` for island hydration, `StaticPagesComposition` for `/assets/site.js`) and
  the entries (`web/src/entry/`) choose implementations, import adapters or glob-import files; only
  they and the browser adapters use browser globals.
- One named type per file, named after the file; content records export one constant; behaviour
  lives in methods of named classes, never free functions; each React view file exports exactly
  one component, binds through `ViewModelHook.useViewModel` and only renders view state (no page
  content or figures, sorting, filtering, formatting or string building). Use erasable syntax only (no enums,
  namespaces, parameter properties or decorators) and never `@ts-ignore`, `@ts-expect-error` or
  `@ts-nocheck`.
- `web/test/architecture` fails on any import, export, global or computation that breaks these
  rules; `web/test/content` fails when a homepage figure is missing from the résumé, or a role the
  résumé describes is missing from the homepage.

## Source and content

- `web/` renders `/`, `/blog/`, the articles, `/privacy/`, `/404.html` and `/feed.xml`.
  Interactive parts hydrate as islands (`web/src/composition/SiteIslands.tsx` registers them;
  `web/src/presentation/common/Islands.ts` is their contract); everything else is static markup,
  so article bodies never ship as JavaScript. `scripts/build.py` refuses a `site/` file at any of
  those routes.
- The homepage is written for hiring managers. Its content lives in the records under
  `web/src/adapters/content/record/`: the facts in `experience.ts`, `platformStack.ts`, `apps.ts`,
  `experiments.ts`, `skills.ts` and `profile.ts`, and its own words (hero, introductions, About,
  contact, title and descriptions) in `homePage.ts`; views hold no page content. Every figure must come from
  `projects/resume/src/resume.html`, keep qualifiers such as "green on the branch" with their
  figures. The homepage lists every role the résumé describes, Wish and Flickerwall included,
  although the résumé itself hides those two by default; the résumé provenance test checks this. Keep the legacy `#work`, `#code` and `#journey` anchors.
- The app listings are paused for now. `ServerComposition` passes the homepage no apps, so it
  shows no apps group, and `scripts/check.py` asks for homepage links to the product pages only
  while app tiles are shown. `playListed` is false in Bounty's and Multidex's `marketing.json`, so
  their product pages show no Google Play button (Multidex's web app becomes the primary action)
  and the check stops asking for one. The Touché pages, the Multidex article and the résumé's
  projects had their Google Play links removed by hand. Keep `apps.ts` (the provenance test still
  checks it) and the product and policy pages. To list the apps again, pass `apps` in
  `ServerComposition`, set `playListed` to true and restore the hand-removed links.
- Articles: body in `web/src/adapters/content/article/<slug>.html`, entry in
  `web/src/adapters/content/record/articles.ts`. The homepage, blog index and RSS feed follow from
  the entry; also add the URL to `site/sitemap.xml` and render its social card with
  `node scripts/social_cards/render.mjs --only <slug>` (it writes
  `site/assets/images/social/<slug>.png`). The build never renders cards: re-run the script after
  changing a card template or a record a card shows, and commit the images.
- `site/` maps to the published domain root, including hidden `.well-known/` files.
- The design system is in `site/assets/`: `site.css` (tokens, type, header, footer, reading
  layout), `home.css`, `writing.css` and `product.css`. The static pages' theme, menu and reading
  tools, `/assets/site.js`, are built from `web/src/entry/static-pages.ts`; the build refuses a
  `site/assets/site.js`. A palette change to `--paper` must also change
  `web/src/presentation/common/ThemePalette.ts` (a test compares them). Use the existing tokens
  and tile classes instead of inventing another theme.
- Colours carry one meaning each:
  - employer families: Flickerwall magenta, Licious cobalt, Wish teal, Alle violet, Koo emerald,
    Powerplay pink;
  - a solid fill marks Kunal's own work against outlines for the rest;
  - sky marks libraries, experiments and articles; navy marks dark tiles, code and the footer;
  - lime marks only a page's primary action;
  - app colours appear only on their own product pages.
  Never add brown, amber, orange, tan or cream to a published stylesheet, script or inline style
  (the résumé document's own design and DOOM are exempt). Keep letter spacing at −0.025em or
  looser, and preload Bricolage Grotesque and Figtree on pages that load `site.css`;
  `scripts/check.py` enforces all three.
- Theme contract: `localStorage["theme"]` is an explicit `light` or `dark`, otherwise the system
  setting applies; `<html data-theme>` always holds the theme in effect (canvas games observe it).
  The React islands, the built `/assets/site.js`, the product generators and the résumé all
  follow it.
- Pages that use the portfolio header (React pages, `/games/`, `/2048/`, Involute, the résumé
  shell) share one main navigation; `scripts/check.py` fails if a copy drifts. Keep the
  `.home-menu` `<details>` element and `.theme-toggle` button: game scripts and tests use them.
- Preserve keyboard controls, visible focus, mobile layouts, readable HTML and reduced-motion
  behaviour.
- `projects/games/` publishes the game collection and browser adaptations at `/games/`.
  Run `node --test projects/games/tests/*.test.cjs` after changing its rules or solvers.
  Game links belong in the game collection and site footers, outside top navigation and the
  homepage's project selection.
- `projects/resume/` contains the résumé and its editing/export tools. Edit `src/` and run
  `python3 projects/resume/src/build.py` to regenerate its published `index.html`. Its shell
  (`src/shell.html`, `src/screen.css`) mirrors the site header and palette; the document design
  itself is separate.
- `projects/involute/` contains Involute Explorer and its original calculator artifacts.
  Run `node --test projects/involute/tests/geometry.test.cjs` after geometry changes.
- Both projects deploy from this repository at `/resume/` and `/involute/`. Preserve résumé
  query links and the `/involute/explorer.html` redirect.
- `/startup/`, `/yify/` and `/multidex/` are separate project sites. Do not create local
  directories that would shadow those deployments; the build refuses them.

## App product pages and policies

- Bounty (`/bounty/`) and Multidex (`/multidex-app/`) pages are generated by
  `scripts/generate_bounty.py` and `scripts/generate_multidex.py` from `content/`. Edit the
  generators or `site/assets/product.css`, never the generated HTML, and never change approved
  notice text while restyling. Touché's two pages are hand-written under `site/touche/`.
- Their privacy, terms, subscription, support and account-deletion URLs are registered with
  app stores. `scripts/check.py` lists them as protected addresses; never move or remove them.

## Build boundaries

- Edit `site/` and `web/`, not generated `dist/` or `web/dist/`.
- The build publishes only `projects/resume/index.html` and explicitly allowed project web
  files. Do not copy entire project directories into `dist/`: source tools, tests, historical
  Python/CAD/binary artifacts and nested repository configuration are not website output.
- `doom-dist/` is an upstream artifact maintained by `kunal26das/doom` CI. Its workflow replaces
  this directory and pushes a commit to `master`, which must then be squashed in (see History);
  the static build copies it unchanged to `/doom/`.
  Do not hand-edit those generated files or remove the directory.
- `bounty-dist/` is the Bounty web app exported from `kunal26das/bounty` with
  `scripts/export-web-site.sh <this checkout>`; the static build copies it unchanged to
  `/bounty/home/`, next to the generated product page. Replace it with a new export rather than
  hand-editing it, and keep `content/bounty/marketing.json`'s `webUrl` pointing there.
- Keep `site/.well-known/assetlinks.json`, publisher verification, search verification, icons,
  manifest, RSS and sitemap in the deployed artifact.
- Old homepage query links, including `?view=interactive`, display the static portfolio.

## History

`master` holds exactly one commit, authored by Kunal alone, so the repository lists no other
contributor. Land changes as usual (pull requests, Dependabot updates, DOOM deploys), then squash
the whole history into a single commit and force-push `master`. Use short imperative commit
summaries, add no co-author trailers, and run the checks above before publishing.
