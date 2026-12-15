# visual-identity Specification

## Purpose

Covers how every page built on the site's design system looks: the cool palette and what each colour family means, the display and text typefaces, tiles sized by importance, contrast and visible focus, layouts that adapt without horizontal scrolling, the limits on motion, and the brand marks and link-preview cards. It excludes which theme is in effect and how a visitor chooses it, what the pages say, the résumé document's own design, the DOOM port (published unchanged from its upstream build) and the separately deployed project sites.

## Requirements

### Requirement: Cool palette in both themes

Every page on the design system SHALL draw its surfaces and accents from the cool palette: the canvas `#eef0f8` in the light theme and `#0b0e2a` in the dark theme, ink, and the cobalt, violet, emerald, pink, sky, lime and navy families. The site's published stylesheets, scripts and inline styles SHALL contain no brown, amber, orange, tan or cream colour, apart from the résumé document's own design and the upstream DOOM build.

#### Scenario: Light theme
- **WHEN** a page is shown in the light theme
- **THEN** its canvas is `#eef0f8`, neutral tiles are white, and text uses the ink tokens

#### Scenario: Dark theme
- **WHEN** a page is shown in the dark theme
- **THEN** its canvas is `#0b0e2a`, neutral and navy tiles are lighter than the canvas, and saturated family tiles keep their fills

#### Scenario: Warm colour reintroduced
- **WHEN** a stylesheet, script or inline style that the site publishes declares a colour whose hue lies between 15° and 55° with HSL saturation of 20% or more
- **THEN** `scripts/check.py` fails, naming the file and the colour

Verified by: [scripts/check.py](../../../scripts/check.py) (warm-colour check); rendered screenshots of every page type in both themes (manual review).

### Requirement: Colour families carry one meaning each

On the homepage, each employer SHALL own one colour family that all of that role's tiles use: Flickerwall magenta, Licious cobalt, Wish teal, Alle violet, Koo emerald and Powerplay pink. The Licious platform stack SHALL use only cobalt shades. Wherever Kunal's work is compared with the rest, a solid fill SHALL mark what he created, owned, built or ran, outlines or translucent fills SHALL mark the rest, and a legend SHALL say so.

#### Scenario: Role tiles
- **WHEN** a visitor reads the Experience section
- **THEN** every tile belonging to a role is in that employer's family, and no other employer's tiles use it

#### Scenario: Platform stack
- **WHEN** the homepage shows the Licious platform stack
- **THEN** the layers Kunal built or runs are solid cobalt and link to their Licious group, product features are outlined, and runtimes form a navy base

#### Scenario: Module grid
- **WHEN** a role shows its module grid
- **THEN** the modules Kunal created or owned are solid squares, the others are outlined, and the caption states both counts as the résumé gives them

Verified by: homepage view-model unit tests (each role's family, each layer's built-or-ran state and each grid's counts); rendered screenshots (manual review).

### Requirement: Accent colours keep one meaning

Lime SHALL mark only a page's primary action and SHALL never fill a tile, figure or link. An app's own colour SHALL appear only on that app's pages, so the homepage's app tiles are neutral and carry the app's icon and screenshots instead.

#### Scenario: Primary action
- **WHEN** a page shows its primary call to action
- **THEN** that action is the only lime element in its tile

#### Scenario: Apps on the homepage
- **WHEN** a visitor reads the homepage's Projects section
- **THEN** each app tile is a neutral tile with the app's icon, and no app colour sits beside an employer's family

Verified by: rendered screenshots of every page type (manual review).

### Requirement: Display and text typefaces

Pages SHALL set display text in Bricolage Grotesque, running text in Figtree and code in JetBrains Mono, served with their licences from `/assets/fonts/`, so no page requests a font from another host. Every page that loads the shared stylesheet SHALL preload the display and text fonts. No published stylesheet SHALL track tighter than −0.025em, so glyphs never touch, and running text SHALL be at least 16px.

#### Scenario: Fonts load from the site
- **WHEN** any page on the design system loads
- **THEN** every font request goes to `/assets/fonts/` on the site itself

#### Scenario: Fonts not yet loaded
- **WHEN** a font file is slow or fails to load
- **THEN** text is shown in the fallback system sans-serif without overlapping or clipping

#### Scenario: Letter spacing too tight
- **WHEN** a published stylesheet sets `letter-spacing` tighter than −0.025em
- **THEN** `scripts/check.py` fails, naming the stylesheet and the line

#### Scenario: Font preloads
- **WHEN** a page that loads `/assets/site.css` does not preload the display and text fonts, or preloads a font the design system no longer uses
- **THEN** `scripts/check.py` fails, naming the page

Verified by: [scripts/check.py](../../../scripts/check.py) (local references, font preloads and the tracking floor); network inspection and rendered screenshots (manual review).

### Requirement: Tiles follow importance

Tile size and corner radius SHALL follow importance, so hero and role tiles are the largest with the largest radius. A role's strongest figures SHALL get large figure tiles, and its supporting figures SHALL share a list tile with smaller numerals. No tile SHALL exist only to decorate or to repeat another tile, and every tile's text SHALL read as complete sentences.

#### Scenario: Hero
- **WHEN** the homepage opens on a desktop
- **THEN** the first screen shows the headline tile with the name, role, résumé and email actions, the Licious stack, the "#1 contributor" tile and the Bengaluru tile, and no tile repeats the lede

#### Scenario: Figures by importance
- **WHEN** a role has more highlights than primary figure tiles
- **THEN** the remaining highlights appear in that role's list tile with their qualifiers, at a smaller size

Verified by: homepage view-model unit tests (primary and supporting figures per role); rendered screenshots (manual review).

### Requirement: Readable contrast and visible focus

All text SHALL have a contrast of at least 4.5:1 against its background, or 3:1 for text 24px and larger. Every link, button and form control SHALL show a focus ring visible on every tile colour in both themes, and interactive targets SHALL be at least 44px.

#### Scenario: Keyboard focus on a coloured tile
- **WHEN** a keyboard user tabs to a link or button on a magenta, pink, cobalt, teal, emerald, sky or navy tile in either theme, including the lime primary action
- **THEN** a ring of a white inner line and an ink outer line surrounds it

#### Scenario: Automated audit
- **WHEN** axe-core checks WCAG 2.1 A and AA rules on the homepage, writing index, an article, the privacy notice, the 404 page, an app page and notice, the game collection, a game, 2048, Involute and the résumé in both themes
- **THEN** it reports no violations caused by the design system

Verified by: axe-core audit and keyboard walk-through in a browser (manual run, recorded in the change's tasks).

### Requirement: Layout adapts without horizontal scrolling

Pages on the design system SHALL not scroll horizontally at viewport widths from 320px to 1920px. Tiles SHALL reflow to a single column below 640px, and at 860px and narrower the small-screen menu SHALL offer every main-navigation destination.

#### Scenario: Phone width
- **WHEN** a page is shown 390px wide
- **THEN** tiles stack in one column, figures scale to fit their tiles, and the page has no horizontal scroll

#### Scenario: Wide desktop
- **WHEN** a page is shown 1920px wide
- **THEN** content stays within the 1360px grid, centred on the canvas

Verified by: browser checks of document width at 320, 390, 768, 1024, 1440 and 1920px (manual run).

### Requirement: Motion is limited to one load sequence

The homepage MAY play one load sequence that settles the hero tiles and builds the platform stack from its base, finishing within 700ms. No content SHALL animate on scroll or lift on hover. When the visitor prefers reduced motion, nothing SHALL animate.

#### Scenario: Reduced motion
- **WHEN** the system requests reduced motion
- **THEN** the homepage appears in its final state without any animation

#### Scenario: Scrolling
- **WHEN** a visitor scrolls any page
- **THEN** no section fades or slides into view

Verified by: browser checks with and without reduced-motion emulation (manual run).

### Requirement: Brand marks use the identity

The favicon, the touch and Android icons, the web manifest's colours and the social cards SHALL use the identity: a cobalt KD tile and the cool palette, with the manifest's theme and background colours set to `#eef0f8`.

#### Scenario: Shared link
- **WHEN** a page's address is shared on a service that shows link previews
- **THEN** its social card shows the Bento composition in the cool palette

#### Scenario: Browser tab
- **WHEN** a page is open in a browser tab
- **THEN** the tab shows the cobalt KD mark

Verified by: [scripts/check.py](../../../scripts/check.py) (manifest validity and local references); inspection of the icon and card images (manual review).
