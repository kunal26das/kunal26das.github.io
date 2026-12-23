import type { FindArticle } from '../../application/usecase/FindArticle.ts';
import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { ArticleSummaryFormatter } from '../common/ArticleSummaryFormatter.ts';
import { Islands } from '../common/Islands.ts';
import { PageLayouts } from '../common/PageLayouts.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { ArticleViewState } from './state/ArticleViewState.ts';
import type { PageDescriptor } from './state/PageDescriptor.ts';

/**
 * An article page: its header, contents, body and next steps, with a button that copies its
 * address. The navigation and footer mark Writing as the current page.
 */
export class ArticleViewModel extends ViewModel<ArticleViewState> {
    static readonly PAGE = 'writing';

    /** Where the article is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    /** Throws when no article has the slug, so a missing article stops the build. */
    constructor(details: {
        readonly findArticle: FindArticle;
        readonly slug: string;
        readonly profile: GetProfile;
        readonly origin: string;
        readonly summaries: ArticleSummaryFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
    }) {
        const article = details.findArticle.execute(details.slug);
        if (article === null) throw new RangeError(`No article is published with the slug "${details.slug}".`);
        const routes = details.routes;
        const path = routes.article(article.slug);
        super({
            progress: Islands.readingProgress(),
            header: Islands.siteHeader({ page: ArticleViewModel.PAGE }),
            back: { label: 'All writing', href: routes.writing },
            title: article.title,
            subtitle: article.subtitle,
            author: { label: details.profile.execute().name, href: routes.home },
            published: details.summaries.fullDate(article),
            readingTime: details.summaries.readingTime(article),
            topic: article.topic,
            copyLink: Islands.copyButton({ label: 'Copy article link', value: `${details.origin}${path}`, copied: 'Article link copied.' }),
            compactContents: Islands.tableOfContents(Islands.sections(article.sections, true)),
            contents: Islands.tableOfContents(Islands.sections(article.sections, false)),
            body: article.body,
            next: [
                { label: 'All writing', href: routes.writing },
                { label: article.project.label, href: article.project.href },
            ],
            footer: details.footer.create(ArticleViewModel.PAGE),
        });
        this.page = { path, file: routes.fileOf(path), ...PageLayouts.READING, metadata: details.metadata.article(article) };
    }
}
