import type { ModuleGridState } from '../viewmodel/state/ModuleGridState.ts';

/**
 * Lays out a codebase's modules as a grid of squares, one per module, highlighting the ones Kunal
 * created or owned. Fourteen columns, so a 14-module app is one row and a 93-module codebase shows
 * its scale. The grid is decorative; a caption states the figure in words.
 */
export class ModuleGridLayout {
    static readonly CELL = 8;
    static readonly GAP = 3;
    static readonly COLUMNS = 14;
    static readonly RADIUS = '1.5';
    /** The class of a highlighted square. */
    static readonly OWNED_CLASS = 'mine';

    /** The grid for a codebase of `total` modules, of which the first `owned` are highlighted. */
    layout(total: number, owned: number): ModuleGridState {
        if (!Number.isInteger(total) || total < 1) throw new RangeError(`A module grid needs at least one module, not ${total}.`);
        if (!Number.isInteger(owned) || owned < 0 || owned > total) {
            throw new RangeError(`A module grid cannot highlight ${owned} of ${total} modules.`);
        }
        const { CELL, GAP } = ModuleGridLayout;
        const columns = Math.min(ModuleGridLayout.COLUMNS, total);
        const rows = Math.ceil(total / columns);
        const width = columns * CELL + (columns - 1) * GAP;
        const height = rows * CELL + (rows - 1) * GAP;
        return {
            // Half a unit of margin on every side keeps the squares' edges crisp.
            viewBox: `-0.5 -0.5 ${width + 1} ${height + 1}`,
            width: width + 1,
            height: height + 1,
            cellSize: CELL,
            cellRadius: ModuleGridLayout.RADIUS,
            cells: Array.from({ length: total }, (_, index) => ({
                key: index,
                className: index < owned ? ModuleGridLayout.OWNED_CLASS : undefined,
                x: (index % columns) * (CELL + GAP),
                y: Math.floor(index / columns) * (CELL + GAP),
            })),
        };
    }
}
