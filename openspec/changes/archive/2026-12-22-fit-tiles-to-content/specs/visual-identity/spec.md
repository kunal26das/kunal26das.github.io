## MODIFIED Requirements

### Requirement: Colour families carry one meaning each

On the homepage, each employer SHALL own one colour family that all of that role's tiles use: Flickerwall magenta, Licious cobalt, Wish teal, Alle violet, Koo emerald and Powerplay pink. The Licious platform stack SHALL use only cobalt shades. Wherever Kunal's work is compared with the rest, a solid fill SHALL mark what he created, owned, built or ran, outlines or translucent fills SHALL mark the rest, and a legend SHALL say so.

#### Scenario: Role tiles
- **WHEN** a visitor reads the Experience section
- **THEN** every tile belonging to a role is in that employer's family, and no other employer's tiles use it

#### Scenario: Platform stack
- **WHEN** the homepage shows the Licious platform stack
- **THEN** the layers Kunal built or runs are solid cobalt and link to their Licious group, product features are outlined, and runtimes form a navy base

Verified by: homepage view-model unit tests (each role's family and each layer's built-or-ran state); rendered screenshots (manual review).

### Requirement: Tiles follow importance

Tile size and corner radius SHALL follow importance, so hero and role tiles are the largest with the largest radius. A role's figures SHALL follow its tile in one row of figure tiles, strongest first, every figure in the row at one size. No tile SHALL exist only to decorate or to repeat another tile, and every tile's text SHALL read as complete sentences.

#### Scenario: Hero
- **WHEN** the homepage opens on a desktop
- **THEN** the first screen shows the headline tile with the name, role, résumé and email actions, the Licious stack, the "#1 contributor" tile and the Bengaluru tile, and no tile repeats the lede

#### Scenario: Figures by importance
- **WHEN** a role has primary and supporting figures
- **THEN** its primary figures lead its row of figure tiles in the deep shade, its supporting figures follow on the tint with their qualifiers, and a set of figures whose words are only labels ("3 Gradle modules, 6 screens") shares one compact tile

#### Scenario: Codebase share
- **WHEN** a role shows how many of its codebase's modules Kunal created or owned
- **THEN** its tile shows the two counts as a fraction, such as "13/14", which screen readers hear as "13 of 14", followed by a caption that names what was counted and states no count of its own, and both counts are ones the résumé gives

Verified by: homepage view-model unit tests (each role's figure row, codebase share and tile classes); the `ModuleFootprint` unit tests (a caption states no count); the résumé provenance test (both counts); rendered screenshots (manual review).

## ADDED Requirements

### Requirement: Tiles fit their content

Tiles that share a row SHALL be peers with similar amounts to show, and a row SHALL divide evenly by its number of tiles. A tile left alone in a row, or too rich to share one, SHALL take the whole row and set its parts side by side, so that no tile is left mostly empty beside a full one and no tile's text is squeezed into a narrow column.

#### Scenario: A role's figure row
- **WHEN** the homepage shows a role's figure tiles on a desktop
- **THEN** three tiles share a row; two, or four (two by two), take half a row each; one left over takes the row with its figure beside its words; a figure that brings its own points takes a row of its own with its figure, sentence and points side by side; and where a labelled tile sits beside an unlabelled one, their figures still line up

#### Scenario: Tablets and phones
- **WHEN** the homepage is shown between 640px and 860px wide
- **THEN** every figure, library and article tile takes a row and sets its figure or name beside its words, and below 640px every tile stacks in one column

#### Scenario: Libraries and writing
- **WHEN** the homepage shows its libraries and articles
- **THEN** libraries go three to a row from 1280px and two below, articles go three to a row from 1100px, the last row divides evenly, and the newest article runs across its row with its sections beside its summary

#### Scenario: App pages
- **WHEN** a visitor reads a Bounty or Multidex page
- **THEN** its questions and answers are set in balanced columns on one tile, its data section is one band with its heading beside its words, and each plan takes a row with its name beside what it includes; Touché's guide shows its contents beside its reading column

Verified by: a tile-fill audit of the built pages at widths from 390px to 1440px in both themes, in which no tile's content covers less than about three fifths of its height while leaving a gap of more than about 70px, and no tile has an empty stretch of more than 120px (manual run, recorded in the change's tasks); rendered screenshots (manual review).
