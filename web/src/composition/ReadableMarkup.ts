/**
 * Makes rendered HTML readable as source: React renders a page as one line, so each block-level tag
 * is moved onto a line of its own. Hydrated islands and <pre> blocks are left exactly as rendered:
 * an island must match what React hydrates byte for byte, and whitespace is meaningful inside <pre>.
 */
export class ReadableMarkup {
    private static readonly BLOCK = /<(?:head|title|meta|link|script|body|header|main|section|footer|nav|article|aside|figure|figcaption|div|h[1-4]|p|ul|ol|li|dl|dt|dd|pre|svg)[\s>]/g;
    private static readonly ISLAND = /<div data-island=/g;
    private static readonly DIV = /<div[\s>]|<\/div>/g;
    private static readonly PRE = /<pre[\s>][\s\S]*?<\/pre>/g;

    format(html: string): string {
        const ranges = this.protectedRanges(html);
        const inside = (index: number): boolean => ranges.some(([from, to]) => index >= from && index < to);
        return html.replace(ReadableMarkup.BLOCK, (tag: string, offset: number) => (offset > 0 && !inside(offset) ? `\n${tag}` : tag));
    }

    /**
     * Where line breaks must not go: from just after the opening "<" of each island's wrapper to the
     * end of its closing </div>, and from just inside each <pre> to its end. An island whose wrapper
     * never closes protects nothing, as there is no island to keep intact.
     */
    protectedRanges(html: string): readonly (readonly [number, number])[] {
        const ranges: (readonly [number, number])[] = [];
        for (const start of html.matchAll(ReadableMarkup.ISLAND)) {
            let depth = 0;
            const tags = new RegExp(ReadableMarkup.DIV.source, 'g');
            tags.lastIndex = start.index;
            for (let tag = tags.exec(html); tag !== null; tag = tags.exec(html)) {
                depth += tag[0] === '</div>' ? -1 : 1;
                if (depth === 0) {
                    ranges.push([start.index + 1, tags.lastIndex]);
                    break;
                }
            }
        }
        for (const block of html.matchAll(ReadableMarkup.PRE)) {
            ranges.push([block.index + 1, block.index + block[0].length]);
        }
        return ranges;
    }
}
