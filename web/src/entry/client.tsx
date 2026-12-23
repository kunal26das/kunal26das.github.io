// Hydrates the React pages' interactive islands. Everything else on a page is static HTML rendered
// at build time, so article text and page content never ship as JavaScript. The island registry
// decides what each island is; this entry only finds them.
import { hydrateRoot } from 'react-dom/client';
import { BrowserComposition } from '../composition/BrowserComposition.ts';

const composition = new BrowserComposition(window);
for (const element of document.querySelectorAll<HTMLElement>('[data-island]')) {
    const island = composition.island(element.dataset['island'] ?? '', element.dataset['props']);
    if (island !== null) hydrateRoot(element, island);
}
