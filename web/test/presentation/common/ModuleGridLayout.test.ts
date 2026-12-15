import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ModuleGridLayout } from '../../../src/presentation/common/ModuleGridLayout.ts';

const grids = new ModuleGridLayout();

describe('ModuleGridLayout', () => {
    it('lays out the two-square legend', () => {
        const grid = grids.layout(2, 1);
        assert.equal(grid.viewBox, '-0.5 -0.5 20 9');
        assert.equal(grid.width, 20);
        assert.equal(grid.height, 9);
        assert.equal(grid.cellSize, 8);
        assert.equal(grid.cellRadius, '1.5');
        assert.deepEqual(grid.cells, [
            { key: 0, className: 'mine', x: 0, y: 0 },
            { key: 1, className: undefined, x: 11, y: 0 },
        ]);
    });

    it('puts fourteen modules in one row', () => {
        const grid = grids.layout(14, 13);
        assert.equal(grid.viewBox, '-0.5 -0.5 152 9');
        assert.equal(grid.cells.filter(cell => cell.className === 'mine').length, 13);
        assert.equal(grid.cells.at(-1)?.className, undefined);
        assert.equal(grid.cells.at(-1)?.x, 143);
    });

    it('wraps larger codebases onto rows of fourteen', () => {
        const grid = grids.layout(93, 3);
        assert.equal(grid.viewBox, '-0.5 -0.5 152 75');
        assert.equal(grid.height, 75);
        assert.deepEqual(grid.cells[14], { key: 14, className: undefined, x: 0, y: 11 });
        assert.deepEqual(grid.cells[92], { key: 92, className: undefined, x: 88, y: 66 });
    });

    it('highlights every module a codebase was built from alone', () => {
        assert.ok(grids.layout(28, 28).cells.every(cell => cell.className === 'mine'));
        assert.equal(grids.layout(28, 28).viewBox, '-0.5 -0.5 152 20');
    });

    it('rejects impossible grids', () => {
        assert.throws(() => grids.layout(0, 0), RangeError);
        assert.throws(() => grids.layout(3, 4), RangeError);
        assert.throws(() => grids.layout(3, -1), RangeError);
        assert.throws(() => grids.layout(2.5, 1), RangeError);
    });
});
