import { Guard } from './Guard.ts';

/**
 * A layer of a platform that Kunal built or runs, the figure that proves it and where that
 * evidence is. Its work says which: "built" for a layer he made, "ran" for one he operates.
 */
export class PlatformLayer {
    /** What Kunal did with a layer: built it, or ran it. */
    static readonly WORK: readonly ('built' | 'ran')[] = Object.freeze(['built', 'ran'] as const);

    /** The id of the achievement group that states the same figure. */
    readonly evidenceId: string;
    readonly name: string;
    /** The figure that summarises the work, as stated in the résumé. */
    readonly proof: string;
    /** Whether Kunal built the layer or runs it. */
    readonly work: 'built' | 'ran';

    constructor(evidenceId: string, name: string, proof: string, work: 'built' | 'ran') {
        this.evidenceId = Guard.anchor(evidenceId, 'Platform layer evidence id');
        this.name = Guard.text(name, `Platform layer "${evidenceId}" name`);
        this.proof = Guard.text(proof, `Platform layer "${evidenceId}" proof`);
        if (!PlatformLayer.WORK.includes(work)) {
            throw new RangeError(`Platform layer "${evidenceId}" work must be "built" or "ran", not "${String(work)}".`);
        }
        this.work = work;
        Object.freeze(this);
    }
}
