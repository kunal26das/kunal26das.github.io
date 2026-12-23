import { ThemeBootScript } from '../adapters/browser/ThemeBootScript.ts';
import { StaticArticleRepository } from '../adapters/content/StaticArticleRepository.ts';
import { StaticPortfolioRepository } from '../adapters/content/StaticPortfolioRepository.ts';
import { StaticPrivacyNoticeRepository } from '../adapters/content/StaticPrivacyNoticeRepository.ts';
import { articles } from '../adapters/content/record/articles.ts';
import { brand } from '../adapters/content/record/brand.ts';
import { experience } from '../adapters/content/record/experience.ts';
import { experiments } from '../adapters/content/record/experiments.ts';
import { homePage } from '../adapters/content/record/homePage.ts';
import { notFoundPage } from '../adapters/content/record/notFoundPage.ts';
import { platformStack } from '../adapters/content/record/platformStack.ts';
import { privacyNotice } from '../adapters/content/record/privacyNotice.ts';
import { profile } from '../adapters/content/record/profile.ts';
import { site } from '../adapters/content/record/site.ts';
import { skills } from '../adapters/content/record/skills.ts';
import { writingPage } from '../adapters/content/record/writingPage.ts';
import { RssFeedPresenter } from '../adapters/feed/RssFeedPresenter.ts';
import { FindArticle } from '../application/usecase/FindArticle.ts';
import { GetPortfolioOverview } from '../application/usecase/GetPortfolioOverview.ts';
import { GetPrivacyNotice } from '../application/usecase/GetPrivacyNotice.ts';
import { GetProfile } from '../application/usecase/GetProfile.ts';
import { ListArticles } from '../application/usecase/ListArticles.ts';
import { ArticleSummaryFormatter } from '../presentation/common/ArticleSummaryFormatter.ts';
import { DateFormatter } from '../presentation/common/DateFormatter.ts';
import { FigureFit } from '../presentation/common/FigureFit.ts';
import { PageMetadataFactory } from '../presentation/common/PageMetadataFactory.ts';
import { SiteFooterFactory } from '../presentation/common/SiteFooterFactory.ts';
import { SiteRoutes } from '../presentation/common/SiteRoutes.ts';
import { ThemePalette } from '../presentation/common/ThemePalette.ts';
import { ArticlePage } from '../presentation/react/ArticlePage.tsx';
import { HomePage } from '../presentation/react/HomePage.tsx';
import { NotFoundPage } from '../presentation/react/NotFoundPage.tsx';
import { PrivacyPage } from '../presentation/react/PrivacyPage.tsx';
import { WritingPage } from '../presentation/react/WritingPage.tsx';
import { ArticleViewModelFactory } from '../presentation/viewmodel/ArticleViewModelFactory.ts';
import { HomeViewModel } from '../presentation/viewmodel/HomeViewModel.ts';
import { NotFoundViewModel } from '../presentation/viewmodel/NotFoundViewModel.ts';
import { PrivacyViewModel } from '../presentation/viewmodel/PrivacyViewModel.ts';
import { WritingViewModel } from '../presentation/viewmodel/WritingViewModel.ts';
import { InteractionViewModelFactory } from './InteractionViewModelFactory.ts';
import { IslandRenderer } from './IslandRenderer.tsx';
import { MemoryPorts } from './MemoryPorts.ts';
import { PageRenderer } from './PageRenderer.tsx';
import type { PageRoute } from './PageRoute.ts';
import { ReadableMarkup } from './ReadableMarkup.ts';
import { SiteIslands } from './SiteIslands.tsx';

/**
 * The build's composition root: it picks the static content repositories and the memory ports,
 * builds the use cases, factories and page view models on them, and pairs each page view model
 * with its view. The view models say where each page goes, how it is styled and described; the
 * renderers write the HTML. Islands render with memory ports and are never started, so each is in
 * the unresolved state the browser's first render hydrates. The article and privacy bodies are
 * HTML files that only the bundler can import, so the entry passes them in.
 */
export class ServerComposition {
    /** Every page, in the order the site lists them. */
    readonly routes: readonly PageRoute[];
    private readonly pages: PageRenderer;
    private readonly feedPresenter: RssFeedPresenter;

    constructor(content: {
        /** Article bodies by file path, as import.meta.glob returns them; each file is named <slug>.html. */
        readonly articleBodies: Readonly<Record<string, string>>;
        /** The privacy notice's body as HTML. */
        readonly privacyBody: string;
        /** The year the site is built in, for the footer. */
        readonly year: number;
    }) {
        // The homepage's app listing is paused for now, so the portfolio lists no apps. Their records
        // stay in record/apps.ts, which the résumé provenance test still checks: import `apps` from
        // there and pass it here to list them again.
        const portfolio = new StaticPortfolioRepository({ profile, experience, platformStack, apps: [], experiments, skills });
        const articleRepository = new StaticArticleRepository(articles, content.articleBodies);
        const getProfile = new GetProfile(portfolio);
        const findArticle = new FindArticle(articleRepository);
        const routes = new SiteRoutes();
        const listArticles = new ListArticles(articleRepository);
        this.feedPresenter = new RssFeedPresenter({ origin: site.origin, title: site.feedTitle, description: site.feedDescription, routes, articles: listArticles });
        this.pages = new PageRenderer(new ReadableMarkup());

        const islands = new IslandRenderer(SiteIslands.registry(new InteractionViewModelFactory(new MemoryPorts(), { brand, routes })));
        const dates = new DateFormatter();
        const summaries = new ArticleSummaryFormatter(dates);
        const footer = new SiteFooterFactory(getProfile, content.year, routes);
        const metadata = new PageMetadataFactory({
            profile: getProfile,
            site,
            routes,
            palette: ThemePalette.SITE,
            themeBootScript: new ThemeBootScript().source,
        });
        const shared = { profile: getProfile, origin: site.origin, summaries, footer, metadata, routes };

        const home = new HomeViewModel({
            overview: new GetPortfolioOverview(portfolio),
            articles: listArticles,
            dates,
            fits: new FigureFit(),
            copy: homePage,
            ...shared,
        });
        const writing = new WritingViewModel({ articles: listArticles, copy: writingPage, ...shared });
        const articlePages = new ArticleViewModelFactory({ listArticles, findArticle, ...shared }).all();
        const privacy = new PrivacyViewModel({ notice: new GetPrivacyNotice(new StaticPrivacyNoticeRepository(privacyNotice, content.privacyBody)), dates, ...shared });
        const notFound = new NotFoundViewModel({ copy: notFoundPage, ...shared });

        this.routes = Object.freeze<PageRoute[]>([
            { ...home.page, content: <HomePage viewModel={home} renderIsland={islands.render} /> },
            { ...writing.page, content: <WritingPage viewModel={writing} renderIsland={islands.render} /> },
            ...articlePages.map((article): PageRoute => ({ ...article.page, content: <ArticlePage viewModel={article} renderIsland={islands.render} /> })),
            { ...privacy.page, content: <PrivacyPage viewModel={privacy} renderIsland={islands.render} /> },
            { ...notFound.page, content: <NotFoundPage viewModel={notFound} renderIsland={islands.render} /> },
        ]);
    }

    /**
     * A page's complete HTML. The entry and preloads are the client script's addresses; version()
     * adds a stylesheet's content fingerprint.
     */
    render(route: PageRoute, assets: { readonly entry: string; readonly preloads: readonly string[]; readonly version: (href: string) => string }): string {
        return this.pages.render(route, assets);
    }

    /** The RSS feed: every article, newest first. */
    feed(): string {
        return this.feedPresenter.present();
    }
}
