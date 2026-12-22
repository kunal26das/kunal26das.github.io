import type { FindArticle } from '../../application/usecase/FindArticle.ts';
import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { ListArticles } from '../../application/usecase/ListArticles.ts';
import type { ArticleSummaryFormatter } from '../common/ArticleSummaryFormatter.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ArticleViewModel } from './ArticleViewModel.ts';

/** One article page view model for every published article, newest first, as the site publishes them. */
export class ArticleViewModelFactory {
    private readonly details: {
        readonly listArticles: ListArticles;
        readonly findArticle: FindArticle;
        readonly profile: GetProfile;
        readonly origin: string;
        readonly summaries: ArticleSummaryFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
    };

    constructor(details: {
        readonly listArticles: ListArticles;
        readonly findArticle: FindArticle;
        readonly profile: GetProfile;
        readonly origin: string;
        readonly summaries: ArticleSummaryFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
    }) {
        this.details = details;
    }

    all(): readonly ArticleViewModel[] {
        const { listArticles, ...shared } = this.details;
        return listArticles.execute().map(article => new ArticleViewModel({ ...shared, slug: article.slug }));
    }
}
