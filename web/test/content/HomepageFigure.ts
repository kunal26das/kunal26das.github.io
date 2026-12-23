/** A figure the homepage states, where it comes from, and where in the résumé it must appear. */
export interface HomepageFigure {
    /** As the homepage writes it, such as "418", "seven" or "Dec 2023 – Mar 2024". */
    readonly text: string;
    /** The value the résumé must state (see Figure.value), or null when pattern decides. */
    readonly value: string | null;
    /** For a role's dates: the period as the résumé may write it. */
    readonly pattern: RegExp | null;
    /** The record field or view line it comes from, such as experience[0] ("licious").groups[4].points[0]. */
    readonly source: string;
    /** The text it appears in. */
    readonly context: string;
    /** The company (a résumé data-org) whose passages must state it, or null for the whole résumé. */
    readonly scope: string | null;
}
