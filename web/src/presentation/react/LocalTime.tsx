import type { CSSProperties } from 'react';
import type { LocalTimeViewModel } from '../viewmodel/LocalTimeViewModel.ts';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The city tile of the homepage's hero: the city, its offset from UTC until JavaScript runs and its
 * local time after, and its time zone's name. The time is not announced as it changes.
 */
export function LocalTime({ viewModel }: { readonly viewModel: LocalTimeViewModel }) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <div className="bento-tile rank-small tone-navy stat hero-city">
            <p className="stat-label">{state.city}</p>
            <p className="num small" style={{ '--fit': state.fit } as CSSProperties}>
                {state.time === undefined ? state.offset : <time>{state.time}</time>}
            </p>
            <p className="stat-text">{state.note}</p>
        </div>
    );
}
