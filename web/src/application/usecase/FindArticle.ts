import type { Article } from '../../domain/model/Article.ts';
import type { ArticleRepository } from '../../domain/repository/ArticleRepository.ts';

/** Finds the article published at /blog/<slug>/. */
export class FindArticle {
    private readonly articles: ArticleRepository;

    constructor(articles: ArticleRepository) {
        this.articles = articles;
    }

    /** The article with this slug, or null when no article has it. */
    execute(slug: string): Article | null {
        return this.articles.findBySlug(slug);
    }
}
