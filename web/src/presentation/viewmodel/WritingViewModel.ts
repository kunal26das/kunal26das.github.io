import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { ListArticles } from '../../application/usecase/ListArticles.ts';
import type { ArticleSummaryFormatter } from '../common/ArticleSummaryFormatter.ts';
import { Islands } from '../common/Islands.ts';
import { PageLayouts } from '../common/PageLayouts.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { WritingCopy } from './copy/WritingCopy.ts';
import type { PageDescriptor } from './state/PageDescriptor.ts';
import type { WritingViewState } from './state/WritingViewState.ts';

/**
 * The writing index: every article, newest first, the newest leading the list, with notes on the
 * articles and the RSS feed. Its article tiles follow the homepage's rule for listing articles.
 */
export class WritingViewModel extends ViewModel<WritingViewState> {
    static readonly PAGE = 'writing';

    /** Where the writing index is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    /** The origin, without a trailing slash, makes the feed's address absolute for copying. */
    constructor(details: {
        readonly articles: ListArticles;
        readonly profile: GetProfile;
        readonly origin: string;
        readonly summaries: ArticleSummaryFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
        readonly copy: WritingCopy;
    }) {
        const { copy, routes } = details;
        const articles = details.articles.execute();
        super({
            header: Islands.siteHeader({ page: WritingViewModel.PAGE }),
            title: copy.title,
            intro: copy.intro,
            articles: articles.map((article, index) => ({
                className: `bento-tile ${details.summaries.tile(index)}`,
                slug: article.slug,
                titleId: `${article.slug}-title`,
                href: routes.article(article.slug),
                title: article.title,
                date: details.summaries.listDate(article),
                topic: article.topic,
                readingTime: details.summaries.readingTime(article),
                summary: article.summary,
            })),
            notes: {
                title: copy.notes.title,
                text: copy.notes.text,
                correction: {
                    before: copy.notes.correction.before,
                    link: { label: copy.notes.correction.link, href: `mailto:${details.profile.execute().email}` },
                    after: copy.notes.correction.after,
                },
            },
            feed: {
                title: copy.feed.title,
                intro: copy.feed.intro,
                open: { label: copy.feed.open, href: routes.feed },
                copy: Islands.copyButton({ label: copy.feed.copy, value: `${details.origin}${routes.feed}`, copied: copy.feed.copied }),
            },
            footer: details.footer.create(WritingViewModel.PAGE),
        });
        this.page = { path: routes.writing, file: routes.fileOf(routes.writing), ...PageLayouts.WRITING, metadata: details.metadata.writing(copy.metadata, articles) };
    }
}
