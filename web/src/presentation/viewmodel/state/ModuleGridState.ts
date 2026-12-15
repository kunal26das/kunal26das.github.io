/** A module grid ready to draw as SVG: its size, and one square per module. */
export interface ModuleGridState {
    readonly viewBox: string;
    readonly width: number;
    readonly height: number;
    /** The side of each square. */
    readonly cellSize: number;
    /** The corner radius of each square. */
    readonly cellRadius: string;
    readonly cells: readonly {
        readonly key: number;
        /** "mine" for a module Kunal created or owned, otherwise undefined. */
        readonly className: string | undefined;
        readonly x: number;
        readonly y: number;
    }[];
}
