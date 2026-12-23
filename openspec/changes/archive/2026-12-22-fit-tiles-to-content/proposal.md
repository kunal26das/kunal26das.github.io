# Proposal

## Why

The owner disliked the homepage's grid: tiles that shared a row were either mostly filled or mostly
empty, which looked careless. An audit of the built pages at six widths confirmed it. On a desktop,
11 to 15 of the homepage's 38 tiles were badly filled: a figure tile beside a role tile with an
empty middle, list tiles at 41% of their height, a 903px release tile half empty beside a packed
one, libraries and the newest article half empty. The app pages had the same fault in their free
plan, data section and question tiles, and Touché's guide left an empty column. The module grid
(a square per Gradle module, up to 93 of them) was a large part of the cause: it set the height of
every role tile, and its neighbours had too little to fill that height.

## What Changes

- Each role's module grid becomes a fraction, "13/14", read aloud as "13 of 14", with a caption
  that reads on from it ("modules of the app") and states no count of its own. The module legend
  goes.
- Each role is a role tile across the row (company and title beside the fraction; context beside
  the points; groups without a figure side by side; technologies and links), then one row of figure
  tiles that divides evenly: three to a row, two or four by halves, one left over across the row
  and sideways. A figure with points (the Licious groups) takes a row of its own, its figure,
  sentence and points side by side. Below 861px every figure tile turns sideways across its row;
  below 640px tiles stack.
- The list tile goes: supporting figures get tiles of their own on the family's tint, and a set of
  label-only figures shares one compact tile.
- Libraries go three to a row from 1280px and two below, with GitHub as their last peer instead of
  a band. The newest article runs across its row with its sections beside it; the other articles
  go three to a row, and sideways across the row below 861px.
- Bounty and Multidex: their questions sit in balanced columns on one tile, their data section is
  one band, and each plan takes a row, its name beside what it includes. Touché's guide shows its contents beside the
  reading column.
- No figure, notice text, route or anchor changes.
