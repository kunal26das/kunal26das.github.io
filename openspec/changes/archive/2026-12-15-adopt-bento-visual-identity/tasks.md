## 1. Design system

- [x] 1.1 Define the light and dark tokens in `site/assets/site.css`: the existing names (`--paper`, `--sheet`, `--sunk`, `--ink*`, `--rule*`, `--signal*`, `--on-signal`, `--scrim`, radius and width tokens) re-valued, plus the family, radius-rank, spacing and type-scale tokens, under the theme-contract selectors. Verify: style-guide screenshots in both themes and a contrast table for every text/background pair at or above the design's thresholds.
- [x] 1.2 Self-host Bricolage Grotesque and Figtree as Latin-subset variable WOFF2 files with their OFL licences (plus rupee-only faces for "₹"), keep JetBrains Mono for code, replace every Archivo preload with the two new preloads, and delete Archivo and its licence once nothing references it. Verify: `python3 scripts/check.py` passes, and a browser network log shows fonts requested only from `/assets/fonts/`.
- [x] 1.3 Restyle the shared components: header (KD mark, navigation, Résumé pill, theme toggle, `.home-menu`), footer, skip link, links, flat pill buttons, focus ring, tiles and family modifiers, figures, module grid, chips, and the reading layout (title tile, table of contents, progress bar, code blocks, tables, quotes). Verify: style-guide screenshots at 1440px and 390px in both themes, and an axe audit of the style guide with no violations.
- [x] 1.4 Change the theme colours to `#eef0f8` and `#0b0e2a` everywhere they are declared or set. That covers the React document head and theme view model, the static pages' head tags, the generators, Touché, the games, 2048, Involute, the résumé shell and its build, and the web manifest. Verify: the built site contains neither `#f1f3f2` nor `#121618` outside the résumé document's own palette (its design is out of scope), and toggling the theme in a browser updates every `theme-color` tag.
- [x] 1.5 Add three checks to `scripts/check.py`: warm colours in every published stylesheet, script and inline style (the résumé document and DOOM excepted), letter-spacing tighter than −0.025em in a published stylesheet, and the font preloads. Apply the consumer tracking changes in the same step. Verify: each check fails on a scratch copy of `dist/` with its violation injected (`#8a5008` in `site.css`, `letter-spacing: -0.04em`, an Archivo preload), and the real build passes.

## 2. Homepage

- [x] 2.1 Extend the homepage's content records, domain entities and view models with what the bento layout needs: each role's colour family, primary and supporting figures, each stack layer's built-or-ran state, app screenshots and icons, and Bengaluru's UTC offset. Add unit tests. Verify: `npm run check --prefix web` passes, including the résumé provenance test.
- [x] 2.2 Rebuild the homepage views and `home.css`: the hero (headline tile, platform stack, "#1 contributor" and Bengaluru tiles), Experience, Projects, Writing, About, Contact and the footer. Keep the `#journey`, `#work` and `#code` anchors. Verify: the site check passes, and screenshots at 1440px and 390px in both themes match the design.
- [x] 2.3 Publish optimised app screenshots and icons under `site/assets/images/` as WebP at their displayed size, with explicit dimensions and lazy loading below the hero. Verify: they total under 1 MB, and the homepage shows no layout shift while images load.
- [x] 2.4 Add the one hero load sequence and the Bengaluru local-time island with its static fallback. Verify: with reduced motion the page appears in its final state, and without JavaScript the Bengaluru tile shows the city and UTC+5:30.

## 3. Writing, articles, privacy and 404

- [x] 3.1 Restyle the writing index as article tiles. Verify: screenshots in both themes at both widths.
- [x] 3.2 Restyle articles: the title tile, sheet reading column, table-of-contents tile, progress bar, copy-link button and code blocks. Verify: screenshots, and the reading-progress and table-of-contents interaction checks pass.
- [x] 3.3 Restyle the privacy notice and the 404 page, with the 404's destinations as tiles. Verify: screenshots, and the site check passes.

## 4. App pages

- [x] 4.1 Restyle `site/assets/product.css` (Bounty `#6458d7`, Multidex `#58c2ff`, Touché `#18b877`, no lightened dark variants) and the generator templates, then regenerate the Bounty and Multidex pages. Verify: both generators' `--check` pass, and every notice's text content is identical to before the change.
- [x] 4.2 Restyle Touché's two pages. Verify: the Touché policy links are unchanged, the site check passes, and screenshots in both themes.

## 5. Game collection, games, 2048 and Involute

- [x] 5.1 Restyle the game collection and each game's chrome, and move the games' warm colours (the previews, chess's current square, Flow, Tetris and Snake) to distinct family colours. Canvas games keep reading `--sheet`, `--rule` and `--signal-fill`. Verify: `node --test projects/games/tests/*.test.cjs` passes, and screenshots show each board redrawn in both themes.
- [x] 5.2 Restyle 2048 with a cool tile ramp. Verify: the 2048 suite passes, and screenshots in both themes.
- [x] 5.3 Restyle Involute Explorer. Verify: `node --test projects/involute/tests/geometry.test.cjs` passes, and screenshots in both themes.

## 6. Résumé shell

- [x] 6.1 Mirror the new header and palette in `projects/resume/src/shell.html` and `screen.css`, update its theme colours in `build.py`, and rebuild `projects/resume/index.html`. Verify: the résumé self-tests and format tests pass, and the shell matches the site header in both themes.

## 7. Brand marks

- [x] 7.1 Redraw the favicon (SVG and ICO), apple-touch and Android icons as the cobalt KD tile, and set the manifest's colours. Verify: the manifest validates in the site check, and the icons look right at 16, 32, 180 and 512px.
- [x] 7.2 Redraw the site's and each article's social cards at 1200×630 in the Bento composition. Verify: every card referenced by a page exists at that size.

## 8. Documentation and verification

- [x] 8.1 Replace the amber `--signal` rule in `README.md`, `CLAUDE.md` and `openspec/config.yaml` with the Bento colour meanings and the warm-colour ban. Verify: the documented rules match `site/assets/site.css`.
- [x] 8.2 Run the rendered checks from the design for every page type: 1440px and 390px, light and dark, reduced motion, overflow at 320 to 1920px, an axe audit in both themes, and a clean browser console. Verify: screenshots are reviewed, and there are no overflow, axe or console findings.
- [x] 8.3 Run `python3 scripts/build.py`, `python3 scripts/check.py --check-js`, `npm run check --prefix web` and every project test suite. Verify: all pass.
- [x] 8.4 Show the owner the rendered result. The change stays active until the owner has seen it. Verify: the owner's response is recorded. Owner's response (2026-12-15): after the hand-off of the rendered site and the before/after gallery, the owner asked to deploy it as built; the decisions still open are listed under Open Questions in design.md.
