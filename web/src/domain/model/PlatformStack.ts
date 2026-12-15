import { Guard } from './Guard.ts';
import type { PlatformLayer } from './PlatformLayer.ts';

/**
 * An app drawn as an architecture stack: product features on top, the platform layers Kunal built
 * or runs beneath them (listed from the top down), and the runtimes at the base.
 */
export class PlatformStack {
    readonly features: readonly string[];
    readonly layers: readonly PlatformLayer[];
    readonly runtimes: readonly string[];

    constructor(features: readonly string[], layers: readonly PlatformLayer[], runtimes: readonly string[]) {
        this.features = Guard.textList(features, 'Platform stack features');
        this.layers = Guard.nonEmptyList(layers, 'Platform stack layers');
        Guard.distinct(this.layers.map(layer => layer.evidenceId), 'Platform stack layer evidence ids');
        this.runtimes = Guard.textList(runtimes, 'Platform stack runtimes');
        Object.freeze(this);
    }
}
