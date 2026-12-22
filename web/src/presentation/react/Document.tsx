import type { ReactNode } from 'react';
import type { PageMetadata } from '../viewmodel/state/PageMetadata.ts';

/**
 * The full HTML document for one page, rendered once at build time and never hydrated. The head
 * applies a saved theme before the stylesheets load; the body starts with the skip link.
 */
export function Document({ metadata, styles, preloads, entry, bodyClass, children }: {
    readonly metadata: PageMetadata;
    /** Stylesheet addresses, with their content fingerprints. */
    readonly styles: readonly string[];
    /** Script chunks the entry imports, to fetch in parallel. */
    readonly preloads: readonly string[];
    /** The address of the script that hydrates the page's islands. */
    readonly entry: string;
    readonly bodyClass: string | undefined;
    readonly children: ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>{metadata.title}</title>
                <meta name="description" content={metadata.description} />
                {metadata.robots === undefined ? null : <meta name="robots" content={metadata.robots} />}
                <meta name="author" content={metadata.author} />
                {metadata.canonical === undefined ? null : <link rel="canonical" href={metadata.canonical} />}
                <meta property="og:site_name" content={metadata.siteName} />
                <meta property="og:title" content={metadata.socialTitle} />
                <meta property="og:description" content={metadata.socialDescription} />
                <meta property="og:type" content={metadata.type} />
                {metadata.canonical === undefined ? null : <meta property="og:url" content={metadata.canonical} />}
                <meta property="og:image" content={metadata.image} />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:alt" content={metadata.imageAlt} />
                {metadata.publishedTime === undefined ? null : <meta property="article:published_time" content={metadata.publishedTime} />}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={metadata.socialTitle} />
                <meta name="twitter:description" content={metadata.socialDescription} />
                <meta name="twitter:image" content={metadata.image} />
                <meta name="theme-color" content={metadata.themeColors.light} media="(prefers-color-scheme: light)" />
                <meta name="theme-color" content={metadata.themeColors.dark} media="(prefers-color-scheme: dark)" />
                <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
                <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
                <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
                <link rel="manifest" href="/site.webmanifest" />
                <link rel="alternate" type="application/rss+xml" title={metadata.feedTitle} href={metadata.feedHref} />
                <link rel="preload" href="/assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossOrigin="" />
                <link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossOrigin="" />
                <script dangerouslySetInnerHTML={{ __html: metadata.themeBootScript }} />
                {styles.map(href => <link key={href} rel="stylesheet" href={href} />)}
                {preloads.map(href => <link key={href} rel="modulepreload" href={href} />)}
                <script type="module" src={entry} />
                {metadata.jsonLd === undefined ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: metadata.jsonLd }} />}
            </head>
            <body className={bodyClass}>
                <a className="skip-link" href="#main">{metadata.skipLabel}</a>
                {children}
            </body>
        </html>
    );
}
