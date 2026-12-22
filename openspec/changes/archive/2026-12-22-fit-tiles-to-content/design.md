# Design

## Context

Tiles stretched to their row's height, so any two tiles with different amounts to show left one of
them half empty. The previous fixes rearranged grid areas per role (`figures-1` to `figures-3`,
mirrored on every other role) to pair similar heights, which held only for the content of the day.

## Decisions

- **Fit, don't fill.** Rows hold peers: tiles of one kind with similar amounts to show. A row divides
  evenly by its count (quantity selectors on six columns), and a tile alone in a row, or with more to
  show than its peers, takes the whole row and sets its parts side by side. Below 861px a tile that
  would share a row is too narrow for its words, so it takes the row instead.
- **A fraction for the codebase share.** "13/14" says in a glance what 14 squares said, and it does
  not grow with the codebase. The fraction is aria-hidden, with the words ("13 of 14") in the markup
  for screen readers. The caption may not contain a digit (`ModuleFootprint`), so the counts appear
  once and cannot disagree with the words.
- **Figures line up.** In a row where one tile has a label and another has none, the unlabelled tile
  keeps an empty line where the label would be: for rows of two, the pairs of a four, and from
  1100px rows of three.
- **One figure size per row.** The view model gives every single-figure tile in a role's row the
  widest figure's fit; a compact tile sizes each figure to its own column.
- **No layout per role.** The view model names only the row's tile count (`role-figures count-N`)
  and each tile's shade; the stylesheet does the rest, so a new role or figure needs no new rules.

## Risks / Trade-offs

- The homepage is taller between 640px and 1099px, where figure tiles take rows of their own. This
  is the price of readable lines.
- Text in three-to-a-row tiles runs at about 28 to 33 characters a line between 1100px and 1279px.
  That is narrow but readable for the two-to-five-line sentences these tiles hold.
