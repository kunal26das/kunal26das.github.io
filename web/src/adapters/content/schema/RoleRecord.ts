import type { FigureRecord } from './FigureRecord.ts';
import type { LinkRecord } from './LinkRecord.ts';

/**
 * One role in the experience record (record/experience.ts). Dates are ISO 8601, to the month
 * (2024-04) or the year (2022); a null end means the role is current. A role lists its achievements
 * either in titled groups or as points. Its primary figures (the few strongest, each shown in a
 * figure tile) lead its groups or, for a role without groups, are listed in figures; its supporting
 * figures share one list, in sets. The family is the colour the employer owns on the homepage.
 */
export interface RoleRecord {
    readonly id: string;
    readonly company: string;
    readonly title: string;
    readonly family: 'cobalt' | 'violet' | 'emerald' | 'pink' | 'teal' | 'magenta';
    readonly start: string;
    readonly end: string | null;
    readonly place: string;
    readonly context: string;
    /** Modules Kunal created or owned ("mine") out of the codebase's total, and the caption stating it. */
    readonly modules: { readonly total: number; readonly mine: number; readonly caption: string };
    readonly groups?: readonly {
        readonly id: string;
        readonly title: string;
        /** The primary figure the group leads with. */
        readonly figure?: FigureRecord;
        /** The group's other points; a group with a figure may have none. */
        readonly points?: readonly string[];
    }[];
    readonly points?: readonly string[];
    /** Primary figures of a role without groups, strongest first. */
    readonly figures?: readonly FigureRecord[];
    /** Supporting figures, in the sets they are read in, each with an optional label. */
    readonly supporting?: readonly { readonly label?: string; readonly figures: readonly FigureRecord[] }[];
    /** The technologies used, in order. */
    readonly stack: readonly string[];
    readonly links?: readonly LinkRecord[];
}
