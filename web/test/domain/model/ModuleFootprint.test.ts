import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ModuleFootprint } from '../../../src/domain/model/ModuleFootprint.ts';

describe('ModuleFootprint', () => {
    it('holds the owned and total module counts with their caption', () => {
        const footprint = new ModuleFootprint(14, 13, '13 of the app’s 14 modules');
        assert.deepEqual([footprint.total, footprint.owned, footprint.caption], [14, 13, '13 of the app’s 14 modules']);
        assert.ok(Object.isFrozen(footprint));
    });

    it('allows owning every module or none', () => {
        assert.equal(new ModuleFootprint(28, 28, 'All 28 modules').owned, 28);
        assert.equal(new ModuleFootprint(93, 0, 'None of 93').owned, 0);
    });

    it('rejects owning more modules than the codebase has', () => {
        assert.throws(() => new ModuleFootprint(28, 29, 'Impossible'), {
            name: 'RangeError',
            message: "Owned modules (29) cannot exceed the codebase's 28 modules.",
        });
    });

    it('rejects counts that are not whole numbers in range', () => {
        assert.throws(() => new ModuleFootprint(0, 0, 'Empty'), { message: /Module total must be a whole number of at least 1/ });
        assert.throws(() => new ModuleFootprint(-3, 0, 'Negative'), RangeError);
        assert.throws(() => new ModuleFootprint(14.5, 3, 'Fraction'), RangeError);
        assert.throws(() => new ModuleFootprint(14, -1, 'Negative'), { message: /Owned modules must be a whole number of at least 0/ });
        assert.throws(() => new ModuleFootprint(14, 2.5, 'Fraction'), RangeError);
        assert.throws(() => new ModuleFootprint(Number.NaN, 1, 'NaN'), RangeError);
    });

    it('requires a caption, because the grid itself is decorative', () => {
        assert.throws(() => new ModuleFootprint(14, 13, ' '), { message: /Module caption must be non-blank text/ });
    });

    it('requires the caption to state exactly the owned and total counts, so the grid matches its words', () => {
        assert.equal(new ModuleFootprint(93, 3, '3 of the codebase’s 93 modules').owned, 3);
        assert.equal(new ModuleFootprint(14, 14, 'All 14 modules, split out by me').owned, 14);
        assert.equal(new ModuleFootprint(1246, 12, '12 of 1,246 modules').total, 1246);
        assert.throws(() => new ModuleFootprint(93, 4, '3 of the codebase’s 93 modules'), {
            name: 'RangeError',
            message: 'The module caption "3 of the codebase’s 93 modules" must state 4 and 93 and no other count, as the grid shows 4 of 93 modules.',
        });
        assert.throws(() => new ModuleFootprint(14, 14, '13 of the app’s 14 modules'), { message: /must state 14 and no other count, as the grid shows 14 of 14/ });
        assert.throws(() => new ModuleFootprint(28, 27, 'All 28 modules'), RangeError);
        assert.throws(() => new ModuleFootprint(14, 13, '13 of the app’s 14 modules, since 2024'), RangeError);
        assert.throws(() => new ModuleFootprint(14, 13, 'Most of the app’s modules'), RangeError);
        assert.throws(() => new ModuleFootprint(93, 0, '3 of 93'), RangeError);
    });
});
