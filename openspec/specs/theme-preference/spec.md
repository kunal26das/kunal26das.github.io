# Theme Preference Specification

## Purpose

Covers the light and dark themes, and the one visitor preference they share, on every page built on the site's design system: the portfolio pages, the game collection and its games, 2048, Involute Explorer, the Bounty, Multidex and Touché app pages, and the résumé. It excludes how each palette looks, print styles, the résumé's other display options, the DOOM port (published unchanged from its upstream build), the unstyled `/involute/explorer.html` redirect and the separately deployed project sites.

## Requirements

### Requirement: System colour scheme until the visitor chooses

Unless the visitor has saved a choice or selected a résumé theme, every page SHALL show the light or dark theme that matches the system colour scheme, with or without JavaScript, and SHALL switch when that setting changes while the page is open. A stored value other than `light` or `dark` MUST count as no choice. Blocked storage is covered by its own requirement.

#### Scenario: Dark system setting
- **WHEN** a visitor whose system uses a dark colour scheme opens any page without having chosen a theme
- **THEN** the page is shown in the dark theme

#### Scenario: System setting changes while a page is open
- **WHEN** no choice is saved, no résumé theme is selected, and the system colour scheme changes from light to dark while a page is open
- **THEN** the page switches to the dark theme without reloading

#### Scenario: Unrecognised stored value
- **WHEN** browser storage holds `theme` with a value other than `light` or `dark`, such as `auto`, and no résumé theme is selected
- **THEN** every page ignores it and follows the system colour scheme

#### Scenario: JavaScript disabled
- **WHEN** a page is opened with JavaScript disabled
- **THEN** its stylesheet follows the system colour scheme, and neither a saved choice nor a résumé theme named in the address is applied

Verified by: manual review.

### Requirement: An explicit choice is saved and shared

Activating the theme toggle SHALL switch the page to the opposite of the theme in effect and, when storage can be written, SHALL save that theme as `light` or `dark` under the browser storage key `theme`. When scripts run, a saved choice SHALL take precedence over the system colour scheme on every page, whichever page it was made on; only a selected résumé theme overrides it.

#### Scenario: Choosing the dark theme
- **WHEN** the light theme is in effect and the visitor activates the theme toggle
- **THEN** the page switches to the dark theme at once and browser storage holds `theme` = `dark`

#### Scenario: Choice carries across kinds of page
- **WHEN** the visitor chose dark on a portfolio page and then, while the system uses a light scheme, opens a game, 2048, Involute Explorer, an app page or the résumé without a theme in its address
- **THEN** each of those pages opens in the dark theme

#### Scenario: System setting changes after a choice
- **WHEN** a choice is saved and the system colour scheme changes while a page is open
- **THEN** the page keeps the chosen theme

Verified by: [projects/resume/src/browser-selftest.js](../../../projects/resume/src/browser-selftest.js) (run in headless Chrome or Chromium by `python3 projects/resume/src/build.py` when one is installed locally; CI does not run it; checks that the résumé saves a header-toggle choice of light and a panel choice of dark under `theme`); manual review for the other pages.

### Requirement: A saved choice applies before the first paint

Every page SHALL apply a saved `light` or `dark` choice from a script in the document head that runs before the page's stylesheets, so the page is drawn in the chosen theme from its first paint. That script MUST NOT fail when storage is blocked or holds another value.

#### Scenario: Saved choice differs from the system
- **WHEN** browser storage holds `theme` = `light`, the system uses a dark scheme, and the visitor opens any page (the résumé without a theme in its address)
- **THEN** the page is drawn in the light theme from the start, without first showing the dark theme

#### Scenario: Nothing usable saved
- **WHEN** browser storage holds no `theme`, holds another value, or cannot be read
- **THEN** the head script leaves the theme to the system colour scheme and the page continues to load

Verified by: manual review.

### Requirement: The document root names the theme in effect

Once its script has run, every page except the résumé SHALL set `data-theme` on its `<html>` element to `light` or `dark` for the theme in effect, including a theme that comes from the system colour scheme, and SHALL update the attribute whenever the theme changes, so that canvas games and theme-specific styles can follow it.

#### Scenario: Theme from the system colour scheme
- **WHEN** a page loads with no saved choice while the system uses a light scheme
- **THEN** `<html>` carries `data-theme="light"` once the page's script has run

#### Scenario: Before the page's script runs
- **WHEN** no usable choice is saved and the page's script has not yet run
- **THEN** `<html>` has no `data-theme`, and the stylesheet follows the system colour scheme meanwhile

#### Scenario: Canvas games redraw
- **WHEN** Snake or Tetris is open and the theme changes through the toggle or the system setting
- **THEN** the game board is redrawn at once in the new theme's colours, whatever the game's state; Tetris pieces keep the same colours in both themes

Verified by: manual review.

### Requirement: Browser theme colour matches the theme

Every page SHALL declare the theme colour `#eef0f8` for a light and `#0b0e2a` for a dark system scheme, and once its script runs SHALL set every `theme-color` tag to the colour of the theme in effect, updating them whenever the theme changes.

#### Scenario: Without JavaScript
- **WHEN** a page is opened with JavaScript disabled
- **THEN** the browser takes the theme colour for the system colour scheme from the two media-specific `theme-color` tags

#### Scenario: Saved choice differs from the system
- **WHEN** the saved choice is dark, the system uses a light scheme and, on the résumé, the address names no résumé theme
- **THEN** every `theme-color` tag reads `#0b0e2a` once the page's script has run, which on the résumé is before the first paint

#### Scenario: Switching theme
- **WHEN** the visitor switches theme with the toggle, or the system setting changes while no choice is saved
- **THEN** every `theme-color` tag changes to the new theme's colour at once

#### Scenario: Résumé theme named in the address
- **WHEN** the résumé is opened with a résumé theme in its address
- **THEN** its theme colour follows that theme's tone: `#0b0e2a` for dark, slate and terminal, otherwise `#eef0f8`

Verified by: manual review; a search of the built site for the previous theme colours `#f1f3f2` and `#121618` finds none outside the résumé document's own palette, which keeps `#F1F3F2` as a well colour.

### Requirement: Theme toggle appears only with JavaScript

Every page SHALL deliver its theme toggle hidden and SHALL reveal it only when the page's script runs. The visible toggle MUST name the theme it switches to: "Dark", with the accessible name "Switch to dark theme", while the light theme is in effect, and "Light", with "Switch to light theme", while the dark theme is.

#### Scenario: JavaScript disabled
- **WHEN** a page is opened with JavaScript disabled
- **THEN** no theme toggle is shown and the page follows the system colour scheme

#### Scenario: Dark theme in effect
- **WHEN** the page's script has run and the dark theme is in effect
- **THEN** the toggle is visible, reads "Light" and has the accessible name "Switch to light theme"

#### Scenario: Dark résumé theme selected
- **WHEN** the résumé shows a dark résumé theme, such as terminal, while the shared preference is light
- **THEN** its toggle reads "Light" and has the accessible name "Switch to light theme"

Verified by: [projects/resume/src/browser-selftest.js](../../../projects/resume/src/browser-selftest.js) (run in headless Chrome or Chromium by `python3 projects/resume/src/build.py` when one is installed locally; CI does not run it; checks the toggle's accessible name under the terminal theme); manual review for the other pages.

### Requirement: Blocked storage keeps the theme usable

When browser storage cannot be read or written, every page SHALL still resolve a theme and load normally, and its theme toggle SHALL still switch the theme on the current page without saving the choice. Pages other than the résumé SHALL then follow the system colour scheme.

#### Scenario: Page other than the résumé
- **WHEN** storage is blocked and a visitor whose system uses a dark scheme opens a portfolio, game, Involute or app page
- **THEN** the page shows the dark theme, the toggle switches it to light on that page, and the next page opens in the system's scheme again

#### Scenario: Résumé falls back to dark
- **WHEN** storage is blocked and the visitor opens the résumé without a theme in its address
- **THEN** the head script applies the system colour scheme before the first paint, and once the résumé's script runs its Website palette falls back to dark, whatever the system setting

#### Scenario: Résumé choice during a blocked visit
- **WHEN** storage is blocked and the visitor picks the light theme in the résumé's Customize panel and then activates Reset
- **THEN** the light theme applies, and after Reset the Website palette stays light instead of returning to the dark fallback

Verified by: [projects/resume/src/browser-selftest.js](../../../projects/resume/src/browser-selftest.js) (run in headless Chrome or Chromium by `python3 projects/resume/src/build.py` when one is installed locally; CI does not run it; checks an in-page choice and Reset while every storage access throws); manual review for the other pages and the résumé's dark fallback.

### Requirement: Résumé Website palette follows the shared preference

While storage can be read and no résumé theme is selected, the résumé SHALL show its Website palette in the theme of the shared preference: the saved choice, otherwise the system colour scheme. It SHALL record that theme in `data-site-theme` on `<html>`, leave `data-theme` unset and keep `theme` out of its address, and SHALL follow a change to the shared preference made in another tab without reloading.

#### Scenario: Saved choice on the first paint
- **WHEN** `theme` holds `light`, the system uses a dark scheme, and the visitor opens `/resume/` with no `theme` parameter
- **THEN** the head script applies the light Website palette and light theme colour before the first paint, with `data-site-theme="light"` and no `data-theme` on `<html>`

#### Scenario: Preference changed in another tab
- **WHEN** the shared preference changes to dark in another tab while the résumé shows its Website palette
- **THEN** the résumé switches to dark at once, `data-theme` stays unset and no `theme` parameter is added to its address

#### Scenario: Website option or unknown theme in the address
- **WHEN** the address carries `theme=auto` or a theme name the résumé does not offer
- **THEN** the résumé shows the Website palette and drops the parameter from its address

Verified by: [projects/resume/src/browser-selftest.js](../../../projects/resume/src/browser-selftest.js) (run in headless Chrome or Chromium by `python3 projects/resume/src/build.py` when one is installed locally; CI does not run it; dispatches `storage` events for a light and a dark preference and checks `data-site-theme`, the absent `data-theme` and the unchanged address); manual review for the first paint and the address parameter.

### Requirement: Explicit résumé themes win

A résumé theme carried by the address's `theme` parameter (`light`, `dark`, `paper`, `contrast`, `slate` or `terminal`), which the Customize panel and the header toggle also write, SHALL take precedence over the shared preference while the address carries it. Choosing light or dark on the résumé SHALL also save that choice as the shared preference; choosing paper, contrast, slate or terminal MUST NOT change it.

#### Scenario: Theme named in the address
- **WHEN** the visitor opens `/resume/?theme=terminal` while the shared preference is light
- **THEN** the terminal theme applies from the first paint, and later changes to the shared preference do not replace it

#### Scenario: Returning through history
- **WHEN** the visitor reset the résumé and a history navigation within the page then returns to an address carrying `theme=terminal`
- **THEN** the terminal theme is restored

#### Scenario: Reset
- **WHEN** the visitor activates Reset in the Customize panel while a résumé theme is selected
- **THEN** the Website palette returns and `theme` leaves the address

#### Scenario: Header toggle on the résumé
- **WHEN** the visitor activates the header toggle on the résumé
- **THEN** the résumé selects light or dark, opposite to the tone of the theme shown, adds it to the address as `theme` and saves it as the shared preference

#### Scenario: Theme that is not light or dark
- **WHEN** the visitor picks Paper, Contrast, Slate or Terminal in the Customize panel
- **THEN** the résumé shows that theme and adds it to the address, and the shared preference is unchanged

Verified by: [projects/resume/src/browser-selftest.js](../../../projects/resume/src/browser-selftest.js) (run in headless Chrome or Chromium by `python3 projects/resume/src/build.py` when one is installed locally; CI does not run it; checks that the terminal theme survives a `storage` event, that Reset removes it and that a `popstate` back to its address restores it, and that header and panel light or dark choices reach both the address and the shared preference); manual review for the first paint and for the other themes leaving the shared preference unchanged.
