import type { PageMetadata } from './PageMetadata.ts';

/** One page as the build publishes it: its address, the file it is written to, its stylesheets, body class and metadata. */
export interface PageDescriptor {
    /** The page's address on the site, such as /blog/. */
    readonly path: string;
    /** The file it is written to, relative to the site root, such as blog/index.html. */
    readonly file: string;
    /** Root-relative stylesheet addresses, in cascade order. */
    readonly styles: readonly string[];
    readonly bodyClass: string | undefined;
    readonly metadata: PageMetadata;
}
