import type { ModuleGridState } from '../viewmodel/state/ModuleGridState.ts';

/** One square per module in a codebase; highlighted squares are modules Kunal created or owned. Decorative. */
export function ModuleGrid({ grid }: { readonly grid: ModuleGridState }) {
    return (
        <svg className="module-grid" viewBox={grid.viewBox} width={grid.width} height={grid.height} aria-hidden="true" focusable="false">
            {grid.cells.map(cell => (
                <rect
                    key={cell.key}
                    className={cell.className}
                    x={cell.x}
                    y={cell.y}
                    width={grid.cellSize}
                    height={grid.cellSize}
                    rx={grid.cellRadius}
                />
            ))}
        </svg>
    );
}
