import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FigureFit } from '../../../src/presentation/common/FigureFit.ts';

describe('FigureFit', () => {
    const fits = new FigureFit();

    it('measures a figure in ems from the glyph table, rounding up to the hundredth', () => {
        assert.equal(fits.of('#1'), 0.88);
        assert.equal(fits.of('100%'), 2.35);
        assert.equal(fits.of('1,246'), 2.13);
        assert.equal(fits.of('418'), 1.45, 'floating-point noise does not round 1.45 up');
        assert.equal(fits.of('UTC+5:30'), 4.04);
        assert.equal(fits.of('23:04'), 2.45);
    });

    it('never measures a figure narrower than the widths measured in the browser, so it never overflows its tile', () => {
        // Rendered widths at -0.025em, weight 800, optical size 96 (the design system's measurements).
        const measured: readonly (readonly [string, number])[] = [['#1', 0.88], ['418', 1.41], ['1,679', 2.04], ['100%', 2.35], ['1,246', 2.13], ['50,000', 2.95], ['2 weeks', 3.48]];
        for (const [figure, width] of measured) assert.ok(fits.of(figure) >= width, `${figure}: ${fits.of(figure)} < ${width}`);
    });

    it('counts a glyph missing from the table as 0.6em', () => {
        assert.equal(fits.of('Ω'), 0.6);
        assert.equal(fits.of(''), 0);
    });

    it('gives a row of figures the widest one’s fit, so they render at one size', () => {
        assert.equal(fits.widest(['1,679', '100%', '418']), 2.35);
        assert.throws(() => fits.widest([]), { message: 'A row of figures needs at least one figure.' });
    });
});
