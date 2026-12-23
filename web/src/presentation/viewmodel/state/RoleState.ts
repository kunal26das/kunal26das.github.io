import type { DateState } from './DateState.ts';
import type { FigureState } from './FigureState.ts';
import type { LinkState } from './LinkState.ts';

/**
 * One role on the homepage, ready to render in the employer's colour family: a role tile across
 * the row, then one row of figure tiles. The role tile sets who and when (company, title, dates,
 * place and the share of the codebase) beside what (context, points, groups, technologies and
 * links). The figure tiles are peers, each a figure and the words that finish its sentence, so the
 * row divides evenly and no tile is left half empty beside a fuller one.
 */
export interface RoleState {
    readonly id: string;
    /** The block's class. */
    readonly className: string;
    /** The role tile's classes: the family's fill, at the hero rank. */
    readonly tileClassName: string;
    readonly company: string;
    readonly title: string;
    readonly start: DateState;
    /** The end date; while the role continues, iso is undefined and the label reads "present". */
    readonly end: { readonly iso: string | undefined; readonly label: string };
    /** Between the start and end dates, such as " to ". */
    readonly dateSeparator: string;
    readonly place: string;
    readonly context: string;
    /**
     * The modules Kunal created or owned and the codebase's total, shown as a fraction ("13/14")
     * and read aloud as label ("13 of 14"), followed by the caption that reads on from it.
     */
    readonly codebase: { readonly owned: string; readonly total: string; readonly label: string; readonly caption: string };
    /** The technologies, one chip each. */
    readonly stack: readonly string[];
    /** The accessible name of the technologies, such as "Built with". */
    readonly stackLabel: string;
    /** Links about the role, or undefined when it has none. */
    readonly links: readonly LinkState[] | undefined;
    /** The role's achievements that are neither figures nor groups. */
    readonly notes: readonly string[];
    /** The groups that have no figure, each a titled list of points under the role's notes. */
    readonly groups: readonly {
        readonly id: string;
        /** The id of the group's heading, which labels the group. */
        readonly titleId: string;
        readonly title: string;
        readonly points: readonly string[];
    }[];
    /**
     * The row of figure tiles: its classes name how many tiles it holds, so it divides evenly.
     * Primary figures come first, strongest first, in the family's deep shade; supporting figures
     * follow on its tint. A group's tile carries the group's anchor (which the platform stack links
     * to), its title as the label, and its other points. A set of figures whose words are only
     * labels ("Gradle modules") shares one compact tile.
     */
    readonly figures: {
        readonly className: string;
        readonly tiles: readonly {
            readonly key: string;
            readonly id: string | undefined;
            readonly className: string;
            readonly label: string | undefined;
            readonly figures: readonly FigureState[];
            readonly points: readonly string[];
        }[];
    };
}
