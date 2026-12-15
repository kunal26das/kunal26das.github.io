import type { ReactNode } from 'react';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import type { ReadingViewState } from '../viewmodel/state/ReadingViewState.ts';
import { SiteFooter } from './SiteFooter.tsx';

/**
 * The long-form layout shared by the articles and the privacy notice: a title tile whose colour and
 * details the page supplies, contents for small and wide screens, and the body as static HTML.
 */
export function ReadingPage({ state, titleTile, meta, renderIsland }: {
    readonly state: ReadingViewState;
    /** The title tile's classes: article-header, with a tone for a family other than cobalt. */
    readonly titleTile: string;
    /** The byline and details: beside the title on wide screens, under it on small ones. */
    readonly meta: ReactNode;
    readonly renderIsland: (island: IslandState) => ReactNode;
}) {
    return (
        <>
            {renderIsland(state.progress)}
            {renderIsland(state.header)}
            <main id="main" className="shell article-page">
                <header className={titleTile}>
                    <a className="back-link" href={state.back.href}>{state.back.label}</a>
                    <h1 className="article-title" id="article-title">{state.title}</h1>
                    <p className="article-subtitle">{state.subtitle}</p>
                    <div className="article-meta">{meta}</div>
                </header>
                {renderIsland(state.compactContents)}
                <div className="reading-layout">
                    {renderIsland(state.contents)}
                    <div className="reading-column">
                        <article className="prose" aria-labelledby="article-title" dangerouslySetInnerHTML={{ __html: state.body }} />
                        {state.next === undefined ? null : (
                            <nav className="article-end" aria-label="Next steps">
                                {state.next.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
                            </nav>
                        )}
                    </div>
                </div>
            </main>
            <SiteFooter state={state.footer} />
        </>
    );
}
