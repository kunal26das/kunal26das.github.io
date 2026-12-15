/**
 * A figure in the experience record (record/experience.ts): the figure as the page writes it, the
 * words that read on from it, finishing their sentence, and an optional short label shown above it.
 * Both must agree with what the résumé's default view says about that company.
 */
export interface FigureRecord {
    readonly value: string;
    readonly text: string;
    readonly label?: string;
}
