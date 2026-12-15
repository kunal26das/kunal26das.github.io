import type { ReactNode } from 'react';
import type { ArticleViewModel } from '../viewmodel/ArticleViewModel.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import { ReadingPage } from './ReadingPage.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * An article: a title tile in sky, the articles' colour, with the byline, date, reading time, topic
 * and a button that copies its link, then the reading layout.
 */
export function ArticlePage({ viewModel, renderIsland }: {
    readonly viewModel: ArticleViewModel;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <ReadingPage
            state={state}
            titleTile="article-header tone-sky"
            renderIsland={renderIsland}
            meta={(
                <>
                    <span>By <a href={state.author.href}>{state.author.label}</a></span>
                    <time dateTime={state.published.iso}>{state.published.label}</time>
                    <span>{state.readingTime}</span>
                    <span>{state.topic}</span>
                    {renderIsland(state.copyLink)}
                </>
            )}
        />
    );
}
