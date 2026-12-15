## MODIFIED Requirements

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
