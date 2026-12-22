/**
 * Where each page of the portfolio is published, and the file the build writes it to. View models,
 * the metadata and footer factories, the RSS feed and the build take every address from here, so
 * moving a page changes one line. (Content records still link to pages by address, as an author would.)
 */
export class SiteRoutes {
    readonly home = '/';
    readonly writing = '/blog/';
    readonly privacy = '/privacy/';
    readonly notFound = '/404.html';
    readonly feed = '/feed.xml';
    readonly resume = '/resume/';
    readonly games = '/games/';

    constructor() {
        Object.freeze(this);
    }

    /** An article's address: /blog/<slug>/. */
    article(slug: string): string {
        return `${this.writing}${slug}/`;
    }

    /** An article's social preview card, published from site/assets/images/social/<slug>.png. */
    socialCard(slug: string): string {
        return `/assets/images/social/${slug}.png`;
    }

    /** A homepage section: in-page (#about) on the homepage itself, and from the root (/#about) elsewhere. */
    section(id: string, onHome: boolean): string {
        return onHome ? `#${id}` : `${this.home}#${id}`;
    }

    /** The file a page's address is written to, relative to the site root: a folder's address gets its index.html. */
    fileOf(path: string): string {
        if (!path.startsWith('/')) throw new RangeError(`A page address starts with "/", not "${path}".`);
        return path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);
    }
}
