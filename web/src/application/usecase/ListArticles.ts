import type { Article } from '../../domain/model/Article.ts';
import type { ArticleRepository } from '../../domain/repository/ArticleRepository.ts';

/** Lists every article newest first, the order the homepage, writing index and feed all share. */
export class ListArticles {
    private readonly articles: ArticleRepository;

    constructor(articles: ArticleRepository) {
        this.articles = articles;
    }

    /** Articles published on the same day keep the repository's order. */
    execute(): readonly Article[] {
        return Object.freeze([...this.articles.all()].sort((a, b) => b.published.compareTo(a.published)));
    }
}
