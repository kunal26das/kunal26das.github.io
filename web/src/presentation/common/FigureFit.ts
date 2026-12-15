/**
 * How wide a figure is, in ems of the display face at the weight, optical size and tracking the
 * stylesheet gives figures: the --fit a figure divides its tile's width by, so it fills the tile up
 * to its size cap without overflowing (site.css, "Figures"). The glyph widths were measured for
 * Bricolage Grotesque at weight 800, optical size 96 and -0.025em tracking (the design system's
 * glyph table). A glyph missing from the table counts as 0.6em, and the width rounds up to the next
 * hundredth, so a figure is never wider than its fit says.
 */
export class FigureFit {
    private static readonly WIDTHS: ReadonlyMap<string, number> = new Map(Object.entries({
        '0': 0.569, '1': 0.285, '2': 0.526, '3': 0.54, '4': 0.582, '5': 0.54, '6': 0.567, '7': 0.473, '8': 0.583, '9': 0.578,
        ',': 0.168, '.': 0.221, '%': 0.923, '#': 0.588, '+': 0.461, ':': 0.225, '₹': 0.495, ' ': 0.176,
        a: 0.518, b: 0.551, c: 0.514, d: 0.551, e: 0.512, f: 0.351, g: 0.524, h: 0.537, i: 0.209, j: 0.219, k: 0.516, l: 0.209, m: 0.835,
        n: 0.537, o: 0.542, p: 0.549, q: 0.549, r: 0.375, s: 0.492, t: 0.343, u: 0.532, v: 0.505, w: 0.774, x: 0.518, y: 0.514, z: 0.458,
        H: 0.612, U: 0.602, T: 0.491, C: 0.606, K: 0.598, M: 0.797, B: 0.583,
    }));
    private static readonly UNKNOWN = 0.6;

    /** The figure's width in ems, rounded up to the hundredth. */
    of(figure: string): number {
        let width = 0;
        for (const glyph of figure) width += FigureFit.WIDTHS.get(glyph) ?? FigureFit.UNKNOWN;
        // Round away floating-point noise first, so 1.4500000000000002 stays 1.45.
        return Math.ceil(Math.round(width * 1e6) / 1e4) / 100;
    }

    /** The widest of a row of figures: one fit for the row renders every figure in it at the same size. */
    widest(figures: readonly string[]): number {
        if (figures.length === 0) throw new RangeError('A row of figures needs at least one figure.');
        return Math.max(...figures.map(figure => this.of(figure)));
    }
}
