import type { Article } from '../model/Article.ts';

/** The published articles. */
export interface ArticleRepository {
    /** Every article, in the repository's own order. */
    all(): readonly Article[];
    /** The article with this slug, or null when there is none. */
    findBySlug(slug: string): Article | null;
}
