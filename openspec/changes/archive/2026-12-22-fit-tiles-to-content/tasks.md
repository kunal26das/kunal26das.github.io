## 1. Homepage

- [x] 1.1 Replace the module grid with a fraction: `ModuleFootprint` rejects a caption with a digit, the six captions read on from the fraction, the copy's legend becomes `shareSeparator`, and the module grid's layout, state, view and styles are deleted. Verify: `npm run check --prefix web` passes, including the résumé provenance test for both counts.
- [x] 1.2 Rebuild each role as a role tile across the row and one row of figure tiles (`role-figures count-N`, primary tiles in the deep shade, supporting tiles on the tint, label-only sets in one compact tile), and move groups without a figure into the role tile. Verify: the homepage view-model tests cover the row, the shades, the compact tile and the codebase share.
- [x] 1.3 Lay out the figure rows, libraries and articles by count, with sideways tiles across a row, and below 861px. Verify: the tile-fill audit below.

## 2. App pages

- [x] 2.1 Set the Bounty and Multidex questions in balanced columns on one tile, the data section as one band and each plan in a row of its own (name beside features), in the generators and `product.css`, then regenerate. Verify: both generators' `--check` pass and the notices' text is unchanged.
- [x] 2.2 Show Touché's guide contents beside its reading column. Verify: screenshots at 1440px and 820px.

## 3. Verification

- [x] 3.1 Audit the built pages at 1440, 1280, 1200, 1100, 1000, 820, 700 and 390px: no homepage tile's content covers less than about three fifths of its height while leaving a gap of more than about 70px, and none has an empty stretch of more than 120px. Before the change, 11 to 15 desktop homepage tiles failed it; after it, none does at any of those widths.
- [x] 3.2 Review screenshots in both themes; run `python3 scripts/check.py --check-js`, `npm run smoke --prefix web` and the OpenSpec validation.
