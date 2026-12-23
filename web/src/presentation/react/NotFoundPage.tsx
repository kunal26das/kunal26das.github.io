import type { ReactNode } from 'react';
import type { NotFoundViewModel } from '../viewmodel/NotFoundViewModel.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import { SiteFooter } from './SiteFooter.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The page served for any missing address: a title tile, the destinations as a bento of whole-tile
 * links, then a tile naming where each app's policies are.
 */
export function NotFoundPage({ viewModel, renderIsland }: {
    readonly viewModel: NotFoundViewModel;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <>
            {renderIsland(state.header)}
            <main id="main" className="shell not-found">
                <header className="page-intro">
                    <h1>{state.title}</h1>
                    <p>{state.intro}</p>
                </header>
                <ul className="bento destinations">
                    {state.destinations.map(item => (
                        <li key={item.href} className={item.tile}>
                            <a className="tile-link" href={item.href}>{item.label}</a>
                            <p>{item.note}</p>
                        </li>
                    ))}
                </ul>
                <div className="bento-tile not-found-apps">
                    <p>
                        {state.apps.intro}
                        {state.apps.links.map(app => (
                            <span key={app.href}>{app.separator}<a href={app.href}>{app.label}</a></span>
                        ))}
                        {state.apps.end}
                    </p>
                </div>
            </main>
            <SiteFooter state={state.footer} />
        </>
    );
}
