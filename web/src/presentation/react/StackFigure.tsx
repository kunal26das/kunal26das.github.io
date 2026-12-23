import type { CSSProperties } from 'react';
import type { PlatformStackState } from '../viewmodel/state/PlatformStackState.ts';

/**
 * The Licious app drawn as an architecture stack, in a tile of the hero: product features on top
 * as outlined chips (not Kunal's work), the layers he built or runs beneath them as solid cobalt
 * links to the work, each naming whether he built or runs it, and the runtimes as a navy base.
 */
export function StackFigure({ stack }: { readonly stack: PlatformStackState }) {
    return (
        <figure className="bento-tile hero-stack stack" aria-labelledby="stack-title stack-subtitle">
            <div className="stack-head">
                <p className="stack-title" id="stack-title">{stack.title}</p>
                <p className="stack-subtitle" id="stack-subtitle">{stack.subtitle}</p>
            </div>
            <div className="stack-features" style={{ '--order': stack.featuresOrder } as CSSProperties}>
                <p>{stack.featuresLabel}</p>
                <ul className="chips">
                    {stack.features.map(feature => <li className="chip outline" key={feature}>{feature}</li>)}
                </ul>
            </div>
            <ul className="stack-layers" aria-label={stack.layersLabel}>
                {stack.layers.map(layer => (
                    <li key={layer.key} style={{ '--order': layer.order } as CSSProperties}>
                        <a href={layer.href}>
                            <strong>{layer.name}</strong>
                            <span className="stack-proof">{layer.proof}</span>
                            <span className="stack-work">{layer.work}</span>
                        </a>
                    </li>
                ))}
            </ul>
            <ul className="stack-base" aria-label={stack.runtimesLabel} style={{ '--order': stack.baseOrder } as CSSProperties}>
                {stack.runtimes.map(runtime => <li key={runtime}>{runtime}</li>)}
            </ul>
            <figcaption>{stack.caption}</figcaption>
        </figure>
    );
}
