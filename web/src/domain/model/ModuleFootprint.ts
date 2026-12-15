import { Guard } from './Guard.ts';

/**
 * How many of a codebase's modules Kunal created or owned, out of all its modules, with the caption
 * that states the figure in words (the module grid itself is decorative). The caption carries its
 * own qualifiers ("built alone"), so it is written by hand, and checked: the counts it states must
 * be exactly the owned and total counts, so the grid can never highlight a different figure.
 */
export class ModuleFootprint {
    private static readonly COUNT = /(?<![\d.,])\d+(?:,\d{3})*(?![\d.,]?\d)/g;
    private static readonly NONE = /\b(?:none|no)\b/i;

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
        const stated = [...new Set([...caption.matchAll(ModuleFootprint.COUNT)].map(match => Number(match[0].replace(/,/g, ''))))].sort((a, b) => a - b);
        // "None of 93" states the owned count in words; any other count is written in digits.
        const owns = owned === 0 && ModuleFootprint.NONE.test(caption) ? [] : [owned];
        const expected = [...new Set([...owns, total])].sort((a, b) => a - b);
        if (stated.join() !== expected.join()) {
            const counts = owned === total ? `${total}` : `${owned} and ${total}`;
            throw new RangeError(`The module caption "${caption}" must state ${counts} and no other count, as the grid shows ${owned} of ${total} modules.`);
        }
        Object.freeze(this);
    }
}
