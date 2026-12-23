/**
 * Everything a page's <head> declares, resolved: no field needs a default from the view. Optional
 * tags are undefined when the page has none (the 404 page has no canonical address, only it has
 * a robots tag, and only articles have a publication time).
 */
export interface PageMetadata {
    readonly title: string;
    readonly description: string;
    readonly robots: string | undefined;
    readonly author: string;
    readonly canonical: string | undefined;
    readonly siteName: string;
    readonly socialTitle: string;
    readonly socialDescription: string;
    /** The Open Graph type: "website" or "article". */
    readonly type: string;
    /** Absolute address of the 1200 by 630 social image. */
    readonly image: string;
    readonly imageAlt: string;
    readonly publishedTime: string | undefined;
    /** The browser theme colours for a light and a dark system scheme. */
    readonly themeColors: { readonly light: string; readonly dark: string };
    /** The inline script that applies a saved theme before the first paint. */
    readonly themeBootScript: string;
    /** The title and address of the RSS feed every page advertises. */
    readonly feedTitle: string;
    readonly feedHref: string;
    /** The text of the skip link, the first focusable element. */
    readonly skipLabel: string;
    /** The page's structured data, serialised for a <script> element, or undefined when it has none. */
    readonly jsonLd: string | undefined;
}
