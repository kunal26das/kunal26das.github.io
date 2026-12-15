import { renderToStaticMarkup } from 'react-dom/server';
import { Document } from '../presentation/react/Document.tsx';
import type { PageRoute } from './PageRoute.ts';
import type { ReadableMarkup } from './ReadableMarkup.ts';

/**
 * Renders a page's complete HTML document once, at build time: the document view around the page's
 * content, with the client script's addresses and fingerprinted stylesheets, as readable source.
 */
export class PageRenderer {
    private readonly markup: ReadableMarkup;

    constructor(markup: ReadableMarkup) {
        this.markup = markup;
    }

    /**
     * The entry and preloads are the client script's addresses; version() adds a stylesheet's content
     * fingerprint, so a changed stylesheet is never served from cache.
     */
    render(route: PageRoute, assets: { readonly entry: string; readonly preloads: readonly string[]; readonly version: (href: string) => string }): string {
        const markup = renderToStaticMarkup(
            <Document
                metadata={route.metadata}
                styles={route.styles.map(href => assets.version(href))}
                preloads={assets.preloads}
                entry={assets.entry}
                bodyClass={route.bodyClass}
            >
                {route.content}
            </Document>,
        );
        return this.markup.format(`<!DOCTYPE html>\n${markup}\n`);
    }
}
