import type { GetPrivacyNotice } from '../../application/usecase/GetPrivacyNotice.ts';
import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { DateFormatter } from '../common/DateFormatter.ts';
import { Islands } from '../common/Islands.ts';
import { PageLayouts } from '../common/PageLayouts.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { PageDescriptor } from './state/PageDescriptor.ts';
import type { PrivacyViewState } from './state/PrivacyViewState.ts';

/**
 * The website privacy notice, laid out like an article: its header with the date it was last
 * updated, its contents and its body. The footer marks Privacy as the current page.
 */
export class PrivacyViewModel extends ViewModel<PrivacyViewState> {
    static readonly PAGE = 'privacy';

    /** Where the notice is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    constructor(details: {
        readonly notice: GetPrivacyNotice;
        readonly profile: GetProfile;
        readonly dates: DateFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
    }) {
        const notice = details.notice.execute();
        const routes = details.routes;
        super({
            progress: Islands.readingProgress(),
            header: Islands.siteHeader({ page: PrivacyViewModel.PAGE }),
            back: { label: 'Home', href: routes.home },
            title: notice.title,
            subtitle: notice.subtitle,
            author: { label: details.profile.execute().name, href: routes.home },
            updated: { iso: notice.updated.iso, label: details.dates.full(notice.updated) },
            compactContents: Islands.tableOfContents(Islands.sections(notice.sections, true)),
            contents: Islands.tableOfContents(Islands.sections(notice.sections, false)),
            body: notice.body,
            next: undefined,
            footer: details.footer.create(PrivacyViewModel.PAGE),
        });
        this.page = { path: routes.privacy, file: routes.fileOf(routes.privacy), ...PageLayouts.READING, metadata: details.metadata.privacy(notice) };
    }
}
