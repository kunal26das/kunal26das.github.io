import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ModuleFootprint } from '../../../src/domain/model/ModuleFootprint.ts';

describe('ModuleFootprint', () => {
    it('holds the owned and total module counts with their caption', () => {
        const footprint = new ModuleFootprint(14, 13, 'modules of the app');
        assert.deepEqual([footprint.total, footprint.owned, footprint.caption], [14, 13, 'modules of the app']);
        assert.ok(Object.isFrozen(footprint));
    });

    it('allows owning every module or none', () => {
        assert.equal(new ModuleFootprint(28, 28, 'modules, built alone').owned, 28);
        assert.equal(new ModuleFootprint(93, 0, 'modules of the codebase').owned, 0);
    });

    it('rejects owning more modules than the codebase has', () => {
        assert.throws(() => new ModuleFootprint(28, 29, 'modules'), {
            name: 'RangeError',
            message: "Owned modules (29) cannot exceed the codebase's 28 modules.",
        });
    });

    it('rejects counts that are not whole numbers in range', () => {
        assert.throws(() => new ModuleFootprint(0, 0, 'modules'), { message: /Module total must be a whole number of at least 1/ });
        assert.throws(() => new ModuleFootprint(-3, 0, 'modules'), RangeError);
        assert.throws(() => new ModuleFootprint(14.5, 3, 'modules'), RangeError);
        assert.throws(() => new ModuleFootprint(14, -1, 'modules'), { message: /Owned modules must be a whole number of at least 0/ });
        assert.throws(() => new ModuleFootprint(14, 2.5, 'modules'), RangeError);
        assert.throws(() => new ModuleFootprint(Number.NaN, 1, 'modules'), RangeError);
    });

    it('requires a caption, which names what the share counts', () => {
        assert.throws(() => new ModuleFootprint(14, 13, ' '), { message: /Module caption must be non-blank text/ });
    });

    it('rejects a caption that states a count, because it reads on from the share, which states both', () => {
        assert.throws(() => new ModuleFootprint(14, 13, '13 of the app’s 14 modules'), {
            name: 'RangeError',
            message: 'The module caption "13 of the app’s 14 modules" must state no count: it reads on from the share, 13 of 14, which states both.',
        });
        assert.throws(() => new ModuleFootprint(14, 14, 'modules, split out since 2020'), RangeError);
        assert.throws(() => new ModuleFootprint(93, 3, 'of the codebase’s 93 modules'), RangeError);
    });
});
