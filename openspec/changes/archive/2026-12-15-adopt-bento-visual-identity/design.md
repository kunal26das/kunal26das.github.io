# Design

## Context

The owner chose the Bento direction (mockup and screenshots in the session scratchpad,
`directions/d-bento/`). It scored 7, 5 and 8.5 with the judges: the client-taste judge liked its energy,
while the hiring-manager and design-director judges flagged filler tiles, a stat pile, conflicting
colour meanings, touching letters, toy buttons and a missing phone menu. The mockup is light-only and
loads Google Fonts; production needs both themes, self-hosted fonts and the site's existing theme
contract (`localStorage["theme"]`, `<html data-theme>`). This change lands after
`adopt-clean-architecture`, so the homepage's new data flows through content records, domain entities
and view models, and the React views stay free of logic.

## Goals / Non-Goals

**Goals:**
- One bold, cool identity across every page on the design system, in light and dark.
- Fix every judge critique while keeping the energy the owner chose.
- Keep the shared token names, so static pages inherit the palette without logic changes.

**Non-Goals:**
- New content, new routes, or changes to notice text, game rules or the résumé document design.
- A component library or CSS framework; plain CSS files remain.

## Decisions

### Palette

Light and dark are both first-class. Saturated families keep their fills in both themes; neutral
surfaces and tints change.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--paper` | `#eef0f8` | `#0b0e2a` | Canvas; also the browser theme colour |
| `--sheet` | `#ffffff` | `#23284a` | Neutral tiles, reading column, menu sheet |
| `--sunk` | `#e3e6f3` | `#0d1132` | Wells, chips on sheets, inline code (below the sheet in dark) |
| `--ink` | `#0b0f2e` | `#f1f3ff` | Primary text |
| `--ink-2` | `#464b6b` | `#c9cdef` | Secondary text |
| `--ink-3` | `#5c6184` | `#b0b6df` | Meta text (at least 4.5:1 on every surface and tint) |
| `--rule` / `--rule-strong` | ink at 12% / 28% | white at 14% / 30% | Hairlines; `--rule-strong` is decorative only |
| `--signal` | `#2440ff` | `#9aa8ff` | Links in prose, the current item's text |
| `--signal-fill` / `--on-signal` | `#2440ff` / `#ffffff` | `#3a55ff` / `#ffffff` | Solid accent fills and their text |
| `--signal-edge` / `--signal-wash` | `#1a2bb8` / `#dde3ff` | `#8c9bff` / `#212f8c` | Accent borders; the current item and callouts |
| `--signal-figure` | `#2440ff` | `#5b70ff` | Figures and module grids on neutral surfaces |

Families (fill / deep, shared by both themes): cobalt `#2440ff` / `#1a2bb8`, violet `#7b2ff7` /
`#5a1fd1`, emerald `#1ed18c` / `#007a52`, pink `#d6146a` / `#b0105a` (darker than the mockup's
`#e0186f` so small white text clears 4.5:1), sky `#58c2ff` / `#0b6fb8`, lime `#ccf54a`, night
`#0b0f2e`. Tints (light / dark): cobalt `#dde3ff` / `#2a3cab`, violet `#ebddff` / `#561f9c`, emerald
`#cdf5e3` / `#0b5141`, pink `#ffd6e9` / `#5f1866`, sky `#d3eeff` / `#0c4478`. Navy is `#0f1238` in
light and a saturated `#10166c` with a white hairline in dark, so it separates from both the canvas
and the slate sheet. Every dark surface pair that meets differs by at least 1.25:1 or 10 ΔE2000.

Each `.tone-*` class sets surface-context variables (`--surface`, `--fg`, `--fg-2`, `--fg-3`,
`--figure`, `--chip`, `--action`, `--on-action`, `--action-edge`), so buttons, chips, figures, links
and the focus ring render correctly on any tile without modifiers.

Banned: any brown, amber, orange, tan or cream (hue 15°–55° with HSL saturation ≥ 20%) in the site's
published stylesheets, scripts and inline styles, games included. The résumé document's own design
and the upstream DOOM build are out of scope. App screenshots and app icons are product imagery and
keep their own colours; Yify's terracotta icon is left out, as in the mockup.

### Colour meanings

- Experience: one family per employer. Licious cobalt, Alle violet, Koo emerald, Powerplay pink.
- The Licious platform stack uses only cobalt shades. Layers Kunal built or runs are solid cobalt with
  white text and link to their Licious group. Product features are an outlined row, and runtimes are a
  navy base.
- A solid fill means Kunal's work wherever the two are compared: module grids (solid squares = modules
  he created or owned, translucent = the rest) and the stack. A legend says so next to each figure.
- Lime is reserved for the primary action ("Read my résumé" and each page's main call to action).
  It is never a tile, figure, link or hover colour. Figures are white on saturated, deep and navy
  tiles, the family ink on tints, and `--signal-figure` on sheets.
- Sky means libraries, experiments and articles, with no employer. Navy is dark tiles, code and the
  footer.
- Projects: on the homepage, app tiles are neutral sheets carrying the app's icon and screenshots,
  so no app colour sits beside an employer family. An app's colour (`--product`) appears only on its
  own pages: Bounty `#6458d7` (its icon's field) with white text, Touché `#18b877` and Multidex
  `#58c2ff` with night text and a night action. Touché's and Multidex's icons sit on white plates.

### Typography

- Display: Bricolage Grotesque (variable `opsz` and `wght`), weight 700–800. Tracking is −0.01em for
  every heading and title and −0.025em for numerals: a glyph-touch test over 2,044 renders found
  joins at −0.02em ("ft", "fi") and −0.03em ("71", "#1"). No published stylesheet may track tighter
  than −0.025em. Scale order: a page's H1 (46–84px) > section and article titles (40–68px) > role,
  product and game titles (34–56px). Primary figures are capped by rank at 144px.
- Text: Figtree (variable `wght` 400–800). Body text is 17px/1.55, the reading body is 19px/1.65
  within a 37.5rem measure (rendered lines average 69 characters; 68ch of Figtree would be about
  83), labels are 14px at weight 600–700 in sentence case, and there are no all-caps eyebrows.
- Code: JetBrains Mono, in article code blocks only. Archivo is removed.
- Fonts are self-hosted from `/assets/fonts/` as Latin-subset variable WOFF2 files with their OFL
  licences, and `font-display: swap` keeps text visible while they load. Small rupee-only faces
  (`unicode-range: U+20B9`) cover "₹". The subsets have no arrows, so arrows and chevrons are drawn
  (CSS masks and borders). Every page that loads `site.css` preloads the display and text fonts.

### Tiles and hierarchy

- A 12-column grid (`.bento`, spans in zero-specificity `:where()`), 1360px maximum width, 12px gaps
  (10px on phones), 16px phone gutter. Tiles are `.bento-tile` with `.tone-*` and `.rank-*`, because
  2048 owns `.tile`, chess `.rank`, Involute `.legend` and the homepage `.hero`. Below 640px the bento
  is one column in DOM order, so each bento's markup is written in reading order.
- Corner radius follows rank: 32px for hero and role tiles, 24px for standard tiles, 16px for inner
  panels and small tiles, pill for buttons and chips. Nested radius is the outer radius minus padding.
- Flat fills only: no drop shadows, gradients or inset "3D" lips.
- Primary figures (the few strongest per role) get large tiles. Supporting figures share one list
  tile with smaller numerals. No tile exists only to decorate or to repeat another tile.
- Every tile's text is complete sentences. Content is laid out so no tile has an empty middle.
- Buttons are flat pills at least 48px tall. Primary is lime with ink text, secondary is a 2px
  outline in the surrounding text colour.

### Homepage composition

1. Header. The cobalt KD mark, the name, the main navigation (unchanged links and order), an ink
   Résumé pill and the theme toggle. At 860px and narrower the existing `.home-menu` menu takes over.
2. Hero.
   - A cobalt headline tile holds the name and role line, the H1, the lede, the résumé and email
     buttons, and the LinkedIn and GitHub links.
   - Beside it, a sheet tile holds the Licious stack, which spans two rows.
   - Under the headline tile sit the "#1 contributor" tile and a small navy Bengaluru tile. "#1"
     is a Licious fact, so its tile is cobalt deep, with the figure (at most 128px) beside the
     résumé's sentence; it is the hero's only big figure. The Bengaluru tile shows the city and
     UTC+5:30, and the local time (at the supporting-figure size) once JavaScript runs.
   - The DOM order is headline, "#1", Bengaluru, stack, so "#1" reaches a phone's first screen.
   - The hero fits a 1440×800 window under the header (budget 690px).
   - The "Over six years" tile is removed.
3. Experience. A display heading, an introduction and the module-grid legend, then each role.
   - A role tile in the employer's family holds the company, title, dates, place, description, module
     grid, technology list and store links.
   - Its primary figure tiles come from the résumé's group highlights.
   - A list tile holds the supporting points. The `#journey` anchor stays on the section head.
4. Projects (`#work`). App tiles with icon, platform line, description, links and real screenshots,
   then library and experiment tiles (DOOM, Startup, AlgoScope, Involute Explorer, the résumé,
   GitHub). The `#code` anchor stays on the libraries heading.
5. Writing. The latest article is a large tile with its illustration. The others are smaller tiles,
   each with its date and reading time.
6. About and Contact. About is complete sentences plus skills and education tiles on neutral sheets.
   Contact is a cobalt tile, the identity colour that opens the hero, with the email button and
   profiles; pink stays Powerplay's.
7. Footer. Main links, games, privacy, RSS and copyright.

### Other surfaces

- Writing index: a display heading and a grid of article tiles.
- Article and privacy pages:
  - A family-coloured title tile (title, date, reading time, summary).
  - The body on a `--sheet` reading column.
  - A table-of-contents tile, sticky on desktop and a `<details>` on phones.
  - A cobalt reading-progress bar, and code blocks in navy tiles.
- 404: the existing copy, with destinations as a bento of tiles (home, writing, résumé, and the
  Bounty, Multidex and Touché notices).
- App pages:
  - A hero tile in the app's `--product` colour.
  - Feature and notice tiles.
  - Notice pages use the reading layout, and the notice text is untouched.
- Game collection: one tile per game. Game pages, 2048 and Involute keep their boards and rules and
  restyle chrome (header, footer, panels, buttons, score tiles) with the shared tokens. Canvas games
  keep reading `--sheet`, `--rule` and `--signal-fill`, which stay plain hex or `rgb()` values.
- Game colours leave the warm band: 2048's tiles become a cool ramp (pale wells, sky, emerald,
  violet, pink, cobalt), chess's current square sky, and Flow's, Tetris's and Snake's warm or olive
  colours family colours that stay distinct from each other.
- Résumé shell: its header and palette mirror the site. The document design is untouched.

### Brand marks

The favicon (SVG, ICO), apple-touch and Android icons become the cobalt KD tile, with the letters as
outlined paths. The manifest's theme and background colours become `#eef0f8`. The site and article
social cards (1200×630) are redrawn as Bento compositions.

### Motion

One load sequence on the homepage: the hero tiles settle in and the stack builds from the runtimes
up, within 700ms. Nothing animates on scroll, and hover does not lift tiles. Under
`prefers-reduced-motion: reduce` nothing animates.

### Accessibility and responsive rules

- Text contrast is at least 4.5:1 against its own tile, or 3:1 for text 24px and larger.
- The focus ring is a 2px white line (the outline, offset 2px) with a gap in the surface colour and
  a 2px night line drawn as box-shadows, visible on every family in both themes. A page's
  `outline-offset` can move the white line but never hide it; canvases draw an inset ring in ink.
- The phone menu dims the page behind it. A tap outside the open menu closes it without activating
  whatever lies under the tap, and Escape closes it and returns focus to "Menu".
- Targets are at least 44px.
- There is no horizontal scrolling from 320px to 1920px.
- Tiles reflow to one column below 640px.
- Module grids and the stack are pre-rendered, so the page reads completely without JavaScript.

### Verification of rendered output

For each page type (homepage, writing index, article, privacy, 404, an app product page and notice,
game collection, a game, 2048, Involute and the résumé) capture:

- desktop at 1440px and phone at 390px
- light and dark
- reduced motion

Each set is reviewed against this document. Also check widths 320, 768, 1024 and 1920 for horizontal
overflow, and run axe-core (WCAG 2.1 A/AA) in both themes. The browser console must show no errors.

## Risks / Trade-offs

- [Bento is a common pattern] → The distinctiveness comes from hierarchy, real figures, the
  employer colour code and the built-or-ran fill rule, not from the grid itself.
- [Hot pink is near the contrast floor] → It is darkened to `#d6146a`, and small text on pink uses
  white at weight 600 or more.
- [Variable fonts and screenshots add weight] → Latin subsets, screenshots resized to their displayed
  size as WebP, `loading="lazy"` below the hero, and explicit dimensions so nothing shifts.
- [App screenshots carry warm accents] → They are product imagery outside the palette rule, and the
  only warm icon (Yify) is left out.
- [Shared token names now mean different colours] → Every static surface is re-checked visually in
  both themes, and canvas games are redrawn on theme change, as today.

## Migration Plan

Build the design system and style guide first. Then switch the shared stylesheet and fonts, and
update the theme colours everywhere. Then rebuild the React views, the app pages, the game and
project chrome and the résumé shell, then the brand marks. Every step keeps the build, site check and
test suites green, and the old fonts are deleted only once nothing references them. Rollback is a
revert of the change.

## Open Questions

Left open when the owner approved deployment on 2026-12-15; the site shipped as built.

- The featured article tile lists the article's sections instead of an illustration (Homepage
  composition, item 5), because the articles have no illustrations. Keep the list, or draw one per
  article?
- React pages load the whole island client, 74 KB gzipped, the 404 page included; the homepage went
  from about 86 KB to 188 KB gzipped. Accept, or split the client per page?
- The restyle dropped the full stops from two Involute section headings. Restore them?
- The product colours (Bounty `#6458d7`, Multidex `#58c2ff`, Touché `#18b877`) await confirmation.
- The games, 2048, Bounty and Multidex pages still use square icons as link previews. Render
  1200×630 cards for them?
- The Multidex article and the résumé still say "Pokédex", unlike the renamed Multidex pages.
- The résumé's automatic mode removes `<html data-theme>`, unlike the theme contract, and its named
  "terminal amber" and "paper cream" themes remain (the résumé document's own design is exempt).
- `site/touche/assets/touche-social.png` is no longer referenced but stays published for links
  shared earlier.
