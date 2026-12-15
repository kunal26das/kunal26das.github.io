import type { DateState } from './DateState.ts';
import type { FigureState } from './FigureState.ts';
import type { LinkState } from './LinkState.ts';
import type { ModuleGridState } from './ModuleGridState.ts';

/**
 * One role on the homepage, ready to render as a block of tiles in the employer's colour family:
 * the role tile, a tile for each primary figure and one list tile for the rest.
 */
export interface RoleState {
    readonly id: string;
    /** The block's classes: its layout, from how many figure tiles it has, mirrored on alternate roles. */
    readonly className: string;
    /**
     * Each kind of tile's classes, in the employer's colour family: the role tile in the family's
     * fill, the figure tiles in its deep shade and the list tile in its tint.
     */
    readonly tiles: { readonly role: string; readonly figure: string; readonly more: string };
    readonly company: string;
    readonly title: string;
    readonly start: DateState;
    /** The end date; while the role continues, iso is undefined and the label reads "present". */
    readonly end: { readonly iso: string | undefined; readonly label: string };
    /** Between the start and end dates, such as " to ". */
    readonly dateSeparator: string;
    readonly place: string;
    readonly context: string;
    readonly modules: { readonly grid: ModuleGridState; readonly caption: string };
    /** The technologies, one chip each. */
    readonly stack: readonly string[];
    /** The accessible name of the technologies, such as "Built with". */
    readonly stackLabel: string;
    /** Links about the role, or undefined when it has none. */
    readonly links: readonly LinkState[] | undefined;
    /** The role's achievements that are neither figures nor groups, shown in the role tile itself. */
    readonly notes: readonly string[];
    /**
     * The figure tiles, strongest first. A group's tile carries the group's anchor (which the
     * platform stack links to), its title as the label, and its other points.
     */
    readonly figures: readonly {
        readonly key: string;
        readonly id: string | undefined;
        readonly label: string | undefined;
        readonly figure: FigureState;
        readonly points: readonly string[];
    }[];
    /** The list tile: supporting figures in sets and the groups without a figure; undefined when the role has neither. */
    readonly more: {
        readonly sets: readonly {
            readonly key: string;
            /** The list's classes: compact when every figure's words are a short label. */
            readonly className: string;
            readonly label: string | undefined;
            readonly figures: readonly FigureState[];
        }[];
        readonly groups: readonly {
            readonly id: string;
            /** The id of the group's heading, which labels the group. */
            readonly titleId: string;
            readonly title: string;
            readonly points: readonly string[];
        }[];
    } | undefined;
}
