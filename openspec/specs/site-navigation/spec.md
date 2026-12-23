# Site Navigation Specification

## Purpose

Covers how visitors move around kunal26das.github.io: the main navigation shared by every page with the portfolio header, homepage section tracking, the small-screen menu, skip links, the portfolio footer, where games are linked, the product pages' own short navigation and the routes the not-found page offers. It excludes the theme toggle, the reading tools inside long pages, what the pages say, and the preservation of old addresses and anchors.

## Requirements

### Requirement: One shared main navigation

Every page with the portfolio header (the homepage, the writing index, each article, the website privacy notice, the not-found page, the game collection and the games under `/games/`, 2048, Involute Explorer and the résumé) SHALL carry one main navigation that links, in this order, to Experience, Projects, Writing, About and Résumé. The site check MUST fail when any copy leads somewhere different from the homepage's.

#### Scenario: Destinations from any page
- **WHEN** a visitor uses the main navigation on any of those pages
- **THEN** Experience, Projects and About open those sections of the homepage (`/#experience`, `/#projects` and `/#about`), Writing opens the writing index at `/blog/` and Résumé opens `/resume/`
- **AND** the "Kunal Das" brand at the start of the header opens the homepage, showing only its KD mark in windows 380 pixels wide or narrower

#### Scenario: Section links on the homepage
- **WHEN** a visitor follows Experience, Projects or About on the homepage itself
- **THEN** the page scrolls to that section without reloading, and the section's heading comes to rest below the header, which stays pinned to the top of the window

#### Scenario: Without JavaScript
- **WHEN** JavaScript is unavailable
- **THEN** the main navigation is still in the delivered HTML and every link in it works

#### Scenario: A copy drifts
- **WHEN** any copy of the main navigation adds, drops, reorders or retargets a link compared with the homepage header
- **THEN** `python3 scripts/check.py` fails and reports "main navigation differs from the homepage header" for that page

#### Scenario: Pages without the portfolio header
- **WHEN** a visitor opens a Bounty, Multidex or Touché page, or DOOM at `/doom/`
- **THEN** the page has no main navigation, and the site check does not compare it with the homepage header

Verified by: [scripts/check.py](../../../scripts/check.py) (resolves the links of every navigation labelled "Main navigation" outside `/doom/` and fails unless they match the homepage header's, in order; labels and the small-screen menu are not compared), which [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml) runs on every pull request to `master` and before every deployment.

### Requirement: Current page and section marking

The main navigation SHALL mark where the visitor is: Writing as the current page on the writing index and every article, Résumé as the current page on the résumé, and, on the homepage, the Experience, Projects or About link whose section is being read as the current location. Where none of these applies, it SHALL mark no link.

#### Scenario: Reading a homepage section
- **WHEN** a visitor scrolls the homepage until the Projects section crosses a band 40 to 45 percent of the way down the window
- **THEN** the Projects link is underlined and exposed as the current location (`aria-current="location"`), and no other link is marked
- **AND** the mark moves to Experience or About when that section reaches the band; while two of these sections share the band, the one higher on the page is marked

#### Scenario: Outside the tracked sections
- **WHEN** the band lies over the homepage's introduction, its Writing section or its contact section
- **THEN** no main navigation link is marked

#### Scenario: Current page
- **WHEN** a visitor opens the writing index or an article
- **THEN** Writing is marked as the current page (`aria-current="page"`) in the main navigation and in the small-screen menu
- **AND** Résumé is marked the same way on the résumé

#### Scenario: Nothing to mark
- **WHEN** a visitor opens the website privacy notice, the not-found page, the game collection, a game, 2048 or Involute Explorer
- **THEN** no main navigation link is marked

#### Scenario: Tracking unavailable
- **WHEN** JavaScript is unavailable, or the browser cannot report which section is in view
- **THEN** no section link is marked, and the links still lead to their sections

#### Scenario: Narrow windows
- **WHEN** the homepage is read in a window 860 pixels wide or narrower, where the small-screen menu replaces the main navigation
- **THEN** the menu marks no section

Verified by: manual review (no automated check reads the current-page or current-location marks).

### Requirement: Small-screen menu

In windows 860 pixels wide or narrower, every page with the portfolio header SHALL replace the main navigation with a Menu button that opens the same five links followed by Contact. The open menu SHALL close when a link in it is followed, on a click or tap outside it, or on Escape, and Escape SHALL move keyboard focus to the Menu button, except on the résumé when focus was already outside the menu.

#### Scenario: Narrow window
- **WHEN** a page with the portfolio header is shown in a window 860 pixels wide or narrower
- **THEN** the main navigation is hidden and a Menu button takes its place
- **AND** opening it lists Experience, Projects, Writing, About, Résumé and Contact, where Contact opens the homepage's contact section

#### Scenario: Following a link
- **WHEN** the visitor follows a link in the open menu, including an in-page link on the homepage
- **THEN** the menu closes and the destination is shown

#### Scenario: Clicking outside
- **WHEN** the visitor clicks or taps anywhere outside the open menu
- **THEN** the menu closes

#### Scenario: Escape
- **WHEN** the menu is open and the visitor presses Escape
- **THEN** the menu closes and keyboard focus moves to the Menu button (on the résumé, only when focus was inside the menu)

#### Scenario: Without JavaScript
- **WHEN** JavaScript is unavailable
- **THEN** Menu still opens and closes the list as a native disclosure and its links work, but the list stays open until Menu is activated again or another page opens

#### Scenario: Games give way to the menu
- **WHEN** the menu opens during a game of Tetris or Snake
- **THEN** the game pauses
- **AND** while the menu is open, the keys that play Tetris, Snake and 2048 do not move them

#### Scenario: Menu on the résumé
- **WHEN** the visitor opens the résumé's Customize panel while the menu is open
- **THEN** the menu closes
- **AND** while the panel is open in a window narrower than 1,180 pixels, which includes every width that shows Menu, the header behind it cannot be used, so the two are never open together
- **AND** Escape closes the panel when it is open, and otherwise closes the menu

Verified by: [projects/games/tests/tetris.input.test.cjs](../../../projects/games/tests/tetris.input.test.cjs) (opening the menu pauses Tetris, and arrow, P, Escape and Space keys pressed while it is open leave the game unchanged and are not consumed); [projects/2048/tests/input.test.cjs](../../../projects/2048/tests/input.test.cjs) (an open menu stops keys moving the 2048 board); manual review (the breakpoint, the menu's links, closing, focus, Snake's pause and the résumé's panel).

### Requirement: Skip link

Every page with the portfolio header or a product header SHALL offer a skip link as its first focusable element, kept out of view until it receives focus, that moves past the header to the page's main content or straight to its game board or explorer. The site check MUST fail when a skip link's target is missing from its page.

#### Scenario: First Tab
- **WHEN** a keyboard user opens a page and presses Tab once
- **THEN** the skip link appears in the top-left corner, named for where it leads, such as "Skip to content", "Skip to writing", "Skip to article", "Skip to privacy information", "Skip to résumé", "Skip to Bounty content" or "Skip to Multidex content"

#### Scenario: Straight to the game or explorer
- **WHEN** the visitor activates "Skip to game" on Tetris, Snake, Flow Free or 2048, "Skip to chess board" on the chess puzzles or "Skip to explorer" on Involute Explorer
- **THEN** the page moves straight to the board or the explorer

#### Scenario: Straight to the main content
- **WHEN** the visitor activates the skip link on any other page, including Minesweeper, Connect Four and Tic-Tac-Toe
- **THEN** the page moves to its main content, past the header and its navigation

#### Scenario: Pointer and touch use
- **WHEN** a visitor never moves focus onto the skip link
- **THEN** it stays out of view

#### Scenario: Missing target
- **WHEN** a skip link names an element ID that its page does not contain
- **THEN** `python3 scripts/check.py` fails with "missing fragment" for that page

Verified by: [scripts/check.py](../../../scripts/check.py) (every in-page link, skip links included, must name an element ID present on its page, and duplicate IDs fail); manual review (focus order, visibility and labels).

### Requirement: Portfolio footer

The homepage, the writing index, every article, the website privacy notice and the not-found page SHALL end with a footer whose navigation links, in this order, to Writing, the RSS feed, Games, Privacy and Kunal Das's GitHub profile, marking Writing or Privacy as the current page where that applies.

#### Scenario: Footer destinations
- **WHEN** a visitor reaches the footer of one of those pages
- **THEN** Writing opens `/blog/`, RSS feed opens `/feed.xml`, Games opens the game collection at `/games/`, Privacy opens `/privacy/` and GitHub opens `https://github.com/kunal26das`

#### Scenario: Current page in the footer
- **WHEN** the visitor is on the writing index or an article
- **THEN** the footer marks Writing as the current page
- **AND** on the website privacy notice it marks Privacy instead

#### Scenario: Involute Explorer's footer
- **WHEN** a visitor reaches the footer of Involute Explorer
- **THEN** it links to the portfolio, Writing, Games, Privacy and the explorer's source on GitHub, without an RSS link

#### Scenario: A destination is missing
- **WHEN** a build lacks the writing index, the feed, the game collection or the website privacy notice
- **THEN** `python3 scripts/check.py` fails, because each is a protected address and every local link must resolve

Verified by: [scripts/check.py](../../../scripts/check.py) (every local link must resolve in the build, and `/blog/`, `/feed.xml`, `/games/` and `/privacy/` are protected addresses); manual review (the footer's links and their order).

### Requirement: Games stay outside the main navigation

Games SHALL be reached through the game collection at `/games/`, which the portfolio footer and the not-found page link to. The main navigation, the small-screen menu and the homepage's project selection SHALL NOT link to the collection, to the games under `/games/` or to 2048, and each of those games SHALL link back to the collection.

#### Scenario: Finding the games
- **WHEN** a visitor looks for the games
- **THEN** the Games link in the portfolio footer or in Involute Explorer's footer, or the Games entry on the not-found page, opens `/games/`
- **AND** neither the main navigation nor the small-screen menu offers a Games link

#### Scenario: The homepage's project selection
- **WHEN** a visitor reads the homepage's Projects section
- **THEN** its apps and its libraries and experiments link to none of Snake, Minesweeper, Connect Four, Tetris, the chess puzzles, Flow Free, Tic-Tac-Toe or 2048, nor to the collection

#### Scenario: DOOM as an engineering project
- **WHEN** a visitor reads the DOOM entry among the homepage's libraries and experiments
- **THEN** it presents DOOM as a Kotlin Multiplatform port, with links to play it at `/doom/`, to its source and to its article, while the collection also lists it as a game

#### Scenario: The collection and the way back
- **WHEN** a visitor opens `/games/`
- **THEN** it lists Snake, Minesweeper, Connect Four, Tetris, the chess puzzles, Flow Free, Tic-Tac-Toe, 2048 and DOOM, under a Home breadcrumb and above a footer link back to the portfolio
- **AND** each game under `/games/` and 2048 shows a Home / Games breadcrumb and an "All games" footer link back to the collection

Verified by: [scripts/check.py](../../../scripts/check.py) (`/games/`, `/2048/` and `/doom/` are protected addresses, and every link to a game must resolve); manual review against the rule in [CLAUDE.md](../../../CLAUDE.md) (games stay out of the navigation and the project selection).

### Requirement: Product pages have their own short navigation

The Bounty, Multidex and Touché pages SHALL use a product header in place of the portfolio header: the app's icon and name linking to its product page, then a short navigation ending with a "Kunal Das" link to the homepage. They SHALL show no main navigation and no Menu button at any width.

#### Scenario: Bounty and Multidex headers
- **WHEN** a visitor opens any Bounty page
- **THEN** the header links "Bounty" to `/bounty/`, Support to `/bounty/support/`, Privacy to `/bounty/privacy/` and "Kunal Das" to `/`
- **AND** every Multidex page does the same under `/multidex-app/`

#### Scenario: Touché header
- **WHEN** a visitor opens either Touché page
- **THEN** the header links "Touché" to `/touche/`, History guide to `/touche/notification-history/`, Support to the support page on Touché's own site and "Kunal Das" to `/`

#### Scenario: Current page
- **WHEN** the visitor is on a product page, a Support or Privacy notice, or Touché's history guide
- **THEN** the app name on the product page, or the matching header link elsewhere, is marked as the current page
- **AND** on a terms, subscription or account-deletion notice no header link is marked

#### Scenario: Back to the product page
- **WHEN** a visitor reads a Bounty or Multidex notice or Touché's history guide
- **THEN** a back link above the title, "Bounty information", "Multidex information" or "About Touché", returns to the app's product page

#### Scenario: Narrow windows
- **WHEN** a product page is shown in a window 560 pixels wide or narrower
- **THEN** the "Kunal Das" link is hidden, the app link and the other header links stay visible, and no Menu button appears
- **AND** in windows 380 pixels wide or narrower the app link shows only the app's icon

#### Scenario: Reaching a product page from the homepage
- **WHEN** a visitor follows Touché's or Bounty's Website link, or Multidex's "Support and privacy" link, in the homepage's project selection
- **THEN** the app's product page opens
- **AND** the site check fails if the homepage stops linking to the Bounty or Multidex product page while that app's notices are final

Verified by: [scripts/generate_bounty.py](../../../scripts/generate_bounty.py) and [scripts/generate_multidex.py](../../../scripts/generate_multidex.py) (render the header and back link of every Bounty and Multidex page; their check, which every build runs, fails when a committed page differs from that rendering); [scripts/check.py](../../../scripts/check.py) (the homepage must link to final Bounty and Multidex product pages, and every local link must resolve); manual review (Touché's header and the narrow-window layout).

### Requirement: Not-found page routes

The not-found page, which GitHub Pages shows in place of a missing page, SHALL route visitors onward with links written from the site root: to Home, Writing, Résumé and Games, and to the Bounty, Multidex and Touché pages for anyone looking for an app's policies or support. It SHALL carry the main navigation, with no link marked, and the portfolio footer.

#### Scenario: Missing address
- **WHEN** a visitor requests an address with no page, such as a mistyped article URL
- **THEN** the not-found page lists Home (`/`), Writing (`/blog/`), Résumé (`/resume/`) and Games (`/games/`), each with a one-line description

#### Scenario: Looking for an app's policy
- **WHEN** the visitor came looking for an app's privacy policy, terms or support
- **THEN** the page points them to Bounty (`/bounty/`), Multidex (`/multidex-app/`) or Touché (`/touche/`)

#### Scenario: Deeply nested address
- **WHEN** the missing address is several folders deep
- **THEN** every link on the page still leads to the right place, because each one other than the in-page skip link starts from the site root

#### Scenario: Destination missing
- **WHEN** a page the not-found page links to is missing from the build
- **THEN** `python3 scripts/check.py` fails, because every link must resolve and all seven destinations are protected addresses

Verified by: [scripts/check.py](../../../scripts/check.py) (every link on the not-found page must resolve in the build, and its seven destinations are protected addresses); manual review (that GitHub Pages serves the page for missing addresses, and that its links start from the site root).
