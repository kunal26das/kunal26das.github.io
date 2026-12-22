import { Guard } from './Guard.ts';

/**
 * How many of a codebase's modules Kunal created or owned, out of all its modules, with the caption
 * that reads on from that share. The share is shown as a fraction, "13/14", and read as "13 of 14",
 * so the caption names what was counted and carries its own qualifiers ("modules, built alone")
 * but states no count of its own: the fraction is the only place the counts appear, and the words
 * can never disagree with it.
 */
export class ModuleFootprint {
    private static readonly COUNT = /\d/;

    /** Every module in the codebase. */
    readonly total: number;
    /** The modules Kunal created or owned. */
    readonly owned: number;
    readonly caption: string;

    constructor(total: number, owned: number, caption: string) {
        this.total = Guard.positiveInteger(total, 'Module total');
        this.owned = Guard.nonNegativeInteger(owned, 'Owned modules');
        if (owned > total) throw new RangeError(`Owned modules (${owned}) cannot exceed the codebase's ${total} modules.`);
        this.caption = Guard.text(caption, 'Module caption');
        if (ModuleFootprint.COUNT.test(caption)) {
            throw new RangeError(`The module caption "${caption}" must state no count: it reads on from the share, ${owned} of ${total}, which states both.`);
        }
        Object.freeze(this);
    }
}
