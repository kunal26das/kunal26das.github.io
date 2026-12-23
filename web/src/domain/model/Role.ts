import { Guard } from './Guard.ts';
import type { AchievementGroup } from './AchievementGroup.ts';
import type { ColourFamily } from './ColourFamily.ts';
import type { FigureSet } from './FigureSet.ts';
import type { KeyFigure } from './KeyFigure.ts';
import type { Link } from './Link.ts';
import type { ModuleFootprint } from './ModuleFootprint.ts';
import type { Period } from './Period.ts';

/**
 * One role in Kunal's experience. Its achievements are either titled groups (which the platform
 * stack links to) or a single list of points, never both. Its strongest figures are primary: a
 * group may lead with one, and a role without groups lists them itself. Its other figures are
 * supporting, read together in sets. The colour family is the employer's own on the homepage.
 */
export class Role {
    readonly id: string;
    readonly company: string;
    readonly title: string;
    /** The employer's colour family: every tile of this role is in it. */
    readonly family: ColourFamily;
    readonly period: Period;
    readonly place: string;
    /** What the company does and the codebase the role worked in. */
    readonly context: string;
    readonly modules: ModuleFootprint;
    /** Empty when the role lists its achievements as points. */
    readonly groups: readonly AchievementGroup[];
    /** Empty when the role groups its achievements. */
    readonly points: readonly string[];
    /** Primary figures that lead no group, strongest first; a group's own figure is the group's. */
    readonly figures: readonly KeyFigure[];
    /** Supporting figures, in the sets they are read in. */
    readonly supporting: readonly FigureSet[];
    /** The technologies used, in the order they are listed. */
    readonly stack: readonly string[];
    readonly links: readonly Link[];

    constructor(details: {
        readonly id: string;
        readonly company: string;
        readonly title: string;
        readonly family: ColourFamily;
        readonly period: Period;
        readonly place: string;
        readonly context: string;
        readonly modules: ModuleFootprint;
        readonly groups?: readonly AchievementGroup[];
        readonly points?: readonly string[];
        readonly figures?: readonly KeyFigure[];
        readonly supporting?: readonly FigureSet[];
        readonly stack: readonly string[];
        readonly links?: readonly Link[];
    }) {
        this.id = Guard.anchor(details.id, 'Role id');
        const field = `Role "${details.id}"`;
        this.company = Guard.text(details.company, `${field} company`);
        this.title = Guard.text(details.title, `${field} title`);
        this.family = details.family;
        this.period = details.period;
        this.place = Guard.text(details.place, `${field} place`);
        this.context = Guard.text(details.context, `${field} context`);
        this.modules = details.modules;
        const groups = Guard.list(details.groups ?? [], `${field} achievement groups`);
        const points = Guard.list(details.points ?? [], `${field} points`);
        if (groups.length > 0 && points.length > 0) {
            throw new RangeError(`${field} lists achievements both in groups and as points; use one or the other.`);
        }
        if (groups.length === 0 && points.length === 0) {
            throw new RangeError(`${field} needs achievements, either in groups or as points.`);
        }
        Guard.distinct(groups.map(group => group.id), `${field} achievement group ids`);
        this.groups = groups;
        this.points = points.length > 0 ? Guard.textList(points, `${field} points`) : points;
        this.figures = Guard.list(details.figures ?? [], `${field} primary figures`);
        this.supporting = Guard.list(details.supporting ?? [], `${field} supporting figures`);
        const values = [
            ...groups.flatMap(group => (group.figure === null ? [] : [group.figure.value])),
            ...this.figures.map(figure => figure.value),
            ...this.supporting.flatMap(set => set.figures.map(figure => figure.value)),
        ];
        Guard.distinct(values, `${field} figures`);
        this.stack = Guard.textList(details.stack, `${field} stack`);
        this.links = Guard.list(details.links ?? [], `${field} links`);
        Object.freeze(this);
    }

    /** True when the achievements are titled groups rather than a single list of points. */
    get isGrouped(): boolean {
        return this.groups.length > 0;
    }
}
