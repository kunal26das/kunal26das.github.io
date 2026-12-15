import type { CSSProperties } from 'react';
import type { RoleState } from '../viewmodel/state/RoleState.ts';

/** Supporting figures that read together, at the smaller size, each above its words; the set's label first, if it has one. */
export function FigureSetList({ set }: { readonly set: NonNullable<RoleState['more']>['sets'][number] }) {
    return (
        <div className="figure-set">
            {set.label === undefined ? null : <p className="stat-label">{set.label}</p>}
            <ul className={set.className}>
                {set.figures.map(figure => (
                    <li key={figure.value}>
                        <p className="num small" style={{ '--fit': figure.fit } as CSSProperties}>{figure.value}</p>
                        <p className="stat-text">{figure.text}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}
