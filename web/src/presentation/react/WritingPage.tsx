import type { ReactNode } from 'react';
import type { WritingViewModel } from '../viewmodel/WritingViewModel.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import { SiteFooter } from './SiteFooter.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The writing index: a sky title tile, then a bento of article tiles in reading order, newest first
 * and largest, each a whole-tile link, then notes on the articles and the RSS feed. Sky is the
 * articles' colour.
 */
export function WritingPage({ viewModel, renderIsland }: {
    readonly viewModel: WritingViewModel;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <>
            {renderIsland(state.header)}
            <main id="main" className="shell writing">
                <header className="page-intro tone-sky">
                    <h1>{state.title}</h1>
                    <p>{state.intro}</p>
                </header>
                <ol className="bento writing-list">
                    {state.articles.map(article => (
                        <li key={article.slug} className={article.className}>
                            <article aria-labelledby={article.titleId}>
                                <p className="writing-topic">{article.topic}</p>
                                <h2 id={article.titleId}><a className="tile-link" href={article.href}>{article.title}</a></h2>
                                <p className="writing-summary">{article.summary}</p>
                                <p className="writing-meta">
                                    <time dateTime={article.date.iso}>{article.date.label}</time>
                                    <span>{article.readingTime}</span>
                                </p>
                            </article>
                        </li>
                    ))}
                </ol>
                <div className="bento writing-notes">
                    <section className="bento-tile" aria-labelledby="notes-title">
                        <h2 id="notes-title">{state.notes.title}</h2>
                        <p>{state.notes.text}</p>
                        <p>{state.notes.correction.before}<a href={state.notes.correction.link.href}>{state.notes.correction.link.label}</a>{state.notes.correction.after}</p>
                    </section>
                    <section className="bento-tile" aria-labelledby="feed-title">
                        <h2 id="feed-title">{state.feed.title}</h2>
                        <p>{state.feed.intro}</p>
                        <div className="link-row">
                            <a href={state.feed.open.href}>{state.feed.open.label}</a>
                            {renderIsland(state.feed.copy)}
                        </div>
                    </section>
                </div>
            </main>
            <SiteFooter state={state.footer} />
        </>
    );
}
