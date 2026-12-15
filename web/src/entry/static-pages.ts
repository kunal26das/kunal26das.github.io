// The static pages' script, published at /assets/site.js and loaded with <script defer> by the
// games, 2048, Involute and the Bounty, Multidex and Touché pages. It runs once the page is parsed,
// before the pages' own module scripts, so the menu and theme are bound before a game listens.
import { StaticPagesComposition } from '../composition/StaticPagesComposition.ts';

new StaticPagesComposition(window).start();
