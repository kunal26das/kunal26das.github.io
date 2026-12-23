import { Guard } from './Guard.ts';
import type { KeyFigure } from './KeyFigure.ts';

/**
 * Supporting figures that are read together, at a smaller size than a role's primary figures: two
 * facts about Alle's modules and analytics, say, or the rewards programme's 3 Gradle modules, 6
 * screens and 11 REST endpoints under one label.
 */
export class FigureSet {
    readonly figures: readonly KeyFigure[];
    /** What the figures describe together, or null when each figure's words say it. */
    readonly label: string | null;

    constructor(figures: readonly KeyFigure[], label: string | null = null) {
        this.figures = Guard.nonEmptyList(figures, 'A set of supporting figures');
        Guard.distinct(this.figures.map(figure => figure.value), 'A set of supporting figures');
        this.label = Guard.optionalText(label, 'Supporting figures label');
        Object.freeze(this);
    }
}
