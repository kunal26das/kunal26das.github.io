// The build's renderer, which prerender.mjs loads to write every page's HTML and the feed. The
// article and privacy bodies are imported here because only the bundler can import HTML files.
import privacyBody from '../adapters/content/privacy.html?raw';
import { ServerComposition } from '../composition/ServerComposition.tsx';

/** What prerender.mjs renders: the routes, each page's HTML and the RSS feed. */
export const server = new ServerComposition({
    articleBodies: import.meta.glob<string>('../adapters/content/article/*.html', { query: '?raw', import: 'default', eager: true }),
    privacyBody,
    year: new Date().getFullYear(),
});
