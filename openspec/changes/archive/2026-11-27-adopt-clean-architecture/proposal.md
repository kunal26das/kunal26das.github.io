# Proposal

## Why

The owner requires the web code to follow object-oriented design, SOLID, MVVM and Clean
Architecture. Today the React source mixes concerns: header components hold menu, section-tracking
and theme logic in hooks; formatting and theme rules are free functions; one server module owns
routing, rendering and the RSS feed; and the static pages repeat the same theme, menu and
reading-progress logic in a separate hand-written script. None of it is typed or unit tested, so the
rules are enforced only by convention.

## What Changes

- Move the web source to strict TypeScript, organised in four layers: **domain** (entities and value
  objects such as roles, periods, module footprints, projects, articles and theme preference),
  **application** (use cases and the ports they depend on), **adapters** (static content
  repositories, browser services and the RSS presenter) and **presentation** (view models and
  views). Dependencies point inward only.
- Put every piece of page and interaction state in a view model class with explicit commands. React
  views bind to view models and contain no logic; the same view models drive the static pages
  through a small DOM binding, replacing the duplicated hand-written script.
- Choose implementations only in two composition roots, one for build-time rendering and one for the
  browser.
- Keep one named type per file and put behaviour in named owners instead of free functions.
- Add unit tests for the domain, use cases and view models, an architecture conformance test that
  enforces the layer rule, and a test that every homepage figure appears in the résumé source.
- Make type errors, failing unit tests and layer violations fail the build and CI, and have CI validate
  the OpenSpec specs and changes with the pinned CLI.
- Build the static pages' script (`/assets/site.js`) from the web source; the build refuses a
  hand-written copy under `site/`.
- Visitor-facing behaviour does not change: the same routes, markup semantics, metadata, theme
  contract, navigation behaviour and protected policy addresses.

Success is observable when `python3 scripts/build.py` type-checks and tests the web source before
rendering, CI runs the same gates, every existing check and interaction test still passes, and the
static pages load a script built from the shared view models.

Non-goals: the visual redesign (a separate change once the owner picks a direction), refactoring the
Python build scripts and policy generators, and changing the games, 2048, Involute or résumé
internals.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-build`: the build and CI gain quality gates for the web source (type checking, unit tests,
  architecture conformance and résumé provenance) that must pass before pages are rendered or
  deployed; CI validates the OpenSpec specs; `/assets/site.js` becomes a built, guarded route; the
  Node.js floor rises to 22.18 for native type stripping.

## Impact

- `web/`: source moves from JavaScript to TypeScript under `src/domain`, `src/application`,
  `src/adapters` and `src/presentation`, with composition roots for the server and browser; tests
  under `web/test`. Adds the `typescript` and React type packages as development dependencies only.
- `site/assets/site.js` is generated from `web/` instead of being maintained by hand; the build gains
  a route guard for it.
- `scripts/build.py` and `.github/workflows/deploy.yml` run the new gates; `README.md`, `CLAUDE.md`
  and `openspec/config.yaml` describe the architecture.
- No change to published URLs, page content, policy text, or the Python generators' output.
