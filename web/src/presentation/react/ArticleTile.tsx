import type { HomeViewState } from '../viewmodel/state/HomeViewState.ts';

/**
 * An article as a tile that links to it as a whole: its topic, title, summary, date and reading
 * time. The newest article's larger tile also lists its sections, each linking into the article.
 */
export function ArticleTile({ article, outline }: { readonly article: HomeViewState['articles'][number]; readonly outline: string }) {
    return (
        <li className={article.className}>
            <p className="stat-label">{article.topic}</p>
            <h3 className="article-name"><a className="tile-link" href={article.href}>{article.title}</a></h3>
            <p className="tile-text">{article.summary}</p>
            {article.sections.length === 0 ? null : (
                <nav className="article-outline" aria-label={outline}>
                    <p className="stat-label">{outline}</p>
                    <ol>
                        {article.sections.map(section => <li key={section.href}><a href={section.href}>{section.label}</a></li>)}
                    </ol>
                </nav>
            )}
            <p className="article-facts">
                <time dateTime={article.date.iso}>{article.date.label}</time>
                <span>{article.readingTime}</span>
            </p>
        </li>
    );
}
