import { Guard } from './Guard.ts';
import type { KeyFigure } from './KeyFigure.ts';

/**
 * A titled group of achievements within a role, which other parts of the page can link to by its
 * id. A group may lead with one of the role's primary figures; then its points say the rest, and
 * may be none. A group without a figure needs at least one point.
 */
export class AchievementGroup {
    readonly id: string;
    readonly title: string;
    /** The primary figure the group leads with, or null when it has none. */
    readonly figure: KeyFigure | null;
    readonly points: readonly string[];

    constructor(id: string, title: string, points: readonly string[], figure: KeyFigure | null = null) {
        this.id = Guard.anchor(id, 'Achievement group id');
        this.title = Guard.text(title, `Achievement group "${id}" title`);
        this.figure = figure;
        const field = `Achievement group "${id}" points`;
        this.points = figure === null ? Guard.textList(points, field) : AchievementGroup.optionalTexts(points, field);
        Object.freeze(this);
    }

    /** A frozen list of distinct, non-blank texts, which may be empty. */
    private static optionalTexts(points: readonly string[], field: string): readonly string[] {
        const list = Guard.list(points, field);
        return list.length === 0 ? list : Guard.textList(list, field);
    }
}
