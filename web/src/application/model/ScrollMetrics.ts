/**
 * One measurement of a reading page, in CSS pixels relative to the top of the window: the sticky
 * header's height, the window's height, the reading column's box, the top of each heading and how
 * far the page can still scroll down. It is made on every animation frame while the visitor
 * scrolls, so it checks only that each measurement is a finite number (and sizes not negative),
 * with no other validation to carry.
 */
export class ScrollMetrics {
    /** Height of the sticky header that covers the top of the window (0 when there is none). */
    readonly headerHeight: number;
    readonly viewportHeight: number;
    /** The reading column's top edge and height, or null when the page has no reading column. */
    readonly column: { readonly top: number; readonly height: number } | null;
    /** The headings that exist, in the order they were asked for, with the top edge of each. */
    readonly headings: readonly { readonly id: string; readonly top: number }[];
    /**
     * How far the page can still scroll down: 0 at its end. Null when it was not measured, as for a
     * page that does not scroll the window.
     */
    readonly pageRemaining: number | null;

    constructor(details: {
        readonly headerHeight: number;
        readonly viewportHeight: number;
        readonly column: { readonly top: number; readonly height: number } | null;
        readonly headings: readonly { readonly id: string; readonly top: number }[];
        readonly pageRemaining?: number | null;
    }) {
        this.headerHeight = ScrollMetrics.size(details.headerHeight, 'Header height');
        this.viewportHeight = ScrollMetrics.size(details.viewportHeight, 'Viewport height');
        this.column = details.column === null ? null : Object.freeze({
            top: ScrollMetrics.position(details.column.top, 'Reading column top'),
            height: ScrollMetrics.size(details.column.height, 'Reading column height'),
        });
        if (!Array.isArray(details.headings)) throw new TypeError('Headings must be a list.');
        this.headings = Object.freeze(details.headings.map(heading => {
            if (typeof heading.id !== 'string' || heading.id === '') throw new RangeError('Heading id must be non-empty text.');
            return Object.freeze({ id: heading.id, top: ScrollMetrics.position(heading.top, `Heading "${heading.id}" top`) });
        }));
        const remaining = details.pageRemaining ?? null;
        this.pageRemaining = remaining === null ? null : ScrollMetrics.size(remaining, 'Page remaining');
        Object.freeze(this);
    }

    /** A finite number of pixels, which may be negative (an edge above the window). */
    private static position(value: number, field: string): number {
        if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${field} must be a finite number, not ${String(value)}.`);
        return value;
    }

    /** A finite, non-negative number of pixels. */
    private static size(value: number, field: string): number {
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
            throw new RangeError(`${field} must be a finite number of at least 0, not ${String(value)}.`);
        }
        return value;
    }
}
