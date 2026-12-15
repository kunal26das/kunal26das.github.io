/**
 * Which stylesheets each kind of page loads, in cascade order, and the class its <body> carries.
 * How pages look is the views' and stylesheets' business, so the page view models take their
 * layout from here and a redesign changes it here, not in the composition root.
 */
export class PageLayouts {
    static readonly HOME: { readonly styles: readonly string[]; readonly bodyClass: string | undefined } = Object.freeze({
        styles: Object.freeze(['/assets/site.css', '/assets/home.css']),
        bodyClass: 'home-page',
    });
    static readonly WRITING: { readonly styles: readonly string[]; readonly bodyClass: string | undefined } = Object.freeze({
        styles: Object.freeze(['/assets/site.css', '/assets/writing.css']),
        bodyClass: undefined,
    });
    /** Articles and the privacy notice. */
    static readonly READING: { readonly styles: readonly string[]; readonly bodyClass: string | undefined } = Object.freeze({
        styles: Object.freeze(['/assets/site.css']),
        bodyClass: undefined,
    });
    static readonly NOT_FOUND: { readonly styles: readonly string[]; readonly bodyClass: string | undefined } = Object.freeze({
        styles: Object.freeze(['/assets/site.css', '/assets/writing.css']),
        bodyClass: undefined,
    });
}
