# Proposal

## Why

The owner rejected the current design (graphite with an amber accent) as plain, basic and boring, said
it looks like Claude's interface, and dislikes its brown-reading accent. Five bold directions were
built from the real content and scored by three judges. The owner chose **Bento**: a cool, bright
canvas holding flat, saturated tiles sized by importance, where real figures from the résumé carry
the story and each employer owns a colour family.

The judges' critiques of the Bento mockup are part of the brief, so the production design fixes
them:

- Prime hero space went to a live clock and an "Over six years" tile that repeats the lede.
- Weak figures got the same treatment as the strongest stories.
- Colours meant several things at once (violet was Alle, Bounty and the release-train layer).
- Tight tracking made letters touch, and the 3D pill buttons felt toy-like.
- Some tiles had empty middles, and one sentence ended on a colon.
- Small white text on hot pink sat near the contrast floor.
- Phones had no section menu.
- The mockup had no dark theme.

## What Changes

- A new design system in `site/assets/`.
  - Light and dark palettes: a cool canvas, ink, and saturated cobalt, violet, emerald, hot-pink, sky and lime families.
  - Bricolage Grotesque for display and Figtree for text, both self-hosted.
  - A tile system whose size and corner radius follow hierarchy, flat buttons and a focus ring visible on every tile colour.
  - It replaces Archivo and the amber/graphite palette. JetBrains Mono stays for code only.
- The existing token names (`--paper`, `--sheet`, `--ink*`, `--rule*`, `--signal*` and the radius and width tokens) keep working with new values. Games, 2048, Involute, the app pages and the résumé shell inherit the palette without changes to their logic.
- The homepage is rebuilt as a bento grid.
  - The hero has the headline tile, the Licious platform stack and proof tiles.
  - Experience is role tiles in one colour family per employer, with figure tiles sized by importance.
  - Projects are app tiles with real screenshots, plus library tiles.
  - Writing, About and Contact follow. Every figure still comes from the résumé's default view.
- The writing index, articles, privacy notice and 404 page take the tile language around a calm reading column.
- The Bounty, Multidex and Touché pages, the game collection, 2048, Involute and the résumé shell are restyled. Approved notice text, routes and game rules stay as they are.
- New palette for the favicon, app icons, web manifest, social cards and the browser theme colour (`#eef0f8` light, `#0b0e2a` dark).
- The site check fails if any published stylesheet, script or inline style reintroduces brown, amber, orange or cream (games included), if a stylesheet tracks letters tight enough to touch, or if a page misses the new font preloads.

Success is observable when every page renders in the Bento identity in light and dark themes, at
desktop and phone widths, with no horizontal scrolling, no WCAG 2.1 AA violations in an automated
audit, visible keyboard focus, and the build, site check and every test suite passing.

Non-goals: changing page content beyond what the layout needs (figures and qualifiers stay résumé-
sourced), changing routes or approved notice text, changing game rules or the résumé document's own
design, and the code architecture (covered by `adopt-clean-architecture`, which lands first).

## Capabilities

### New Capabilities

- `visual-identity`: the palette and its colour meanings, typography, tiles, focus, contrast, motion
  and responsive behaviour shared by every page on the design system.

### Modified Capabilities

- `theme-preference`: the browser theme colours change to the new canvas colours.

## Impact

- `site/assets/` (stylesheets, fonts, images, icons), `site/site.webmanifest`, `site/favicon.*`.
- `web/src` views and the homepage's content records, domain and view models, where the bento
  layout needs data (for example a figure's importance or an app's screenshots).
- `scripts/generate_bounty.py` and `scripts/generate_multidex.py` templates, `site/touche/`, and the
  regenerated product pages.
- `projects/games/`, `projects/2048/` and `projects/involute/` styles and header markup, and
  `projects/resume/src/shell.html` and `screen.css` with the rebuilt `projects/resume/index.html`.
- `scripts/check.py` gains the warm-colour, tracking-floor and font-preload checks; `README.md` and
  `CLAUDE.md` describe the new palette rules instead of the amber `--signal` rule.
