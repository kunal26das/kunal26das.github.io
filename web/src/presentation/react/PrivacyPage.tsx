import type { ReactNode } from 'react';
import type { PrivacyViewModel } from '../viewmodel/PrivacyViewModel.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import { ReadingPage } from './ReadingPage.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The website privacy notice: a title tile in the site's cobalt with the byline and the date it was
 * last updated, then the reading layout.
 */
export function PrivacyPage({ viewModel, renderIsland }: {
    readonly viewModel: PrivacyViewModel;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <ReadingPage
            state={state}
            titleTile="article-header"
            renderIsland={renderIsland}
            meta={(
                <>
                    <span>By <a href={state.author.href}>{state.author.label}</a></span>
                    <span>Updated <time dateTime={state.updated.iso}>{state.updated.label}</time></span>
                </>
            )}
        />
    );
}
