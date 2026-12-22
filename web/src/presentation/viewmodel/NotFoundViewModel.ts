import { Islands } from '../common/Islands.ts';
import { PageLayouts } from '../common/PageLayouts.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { NotFoundCopy } from './copy/NotFoundCopy.ts';
import type { NotFoundViewState } from './state/NotFoundViewState.ts';
import type { PageDescriptor } from './state/PageDescriptor.ts';

/**
 * The page GitHub Pages serves for any missing address on the site. It routes visitors to the main
 * pages, each a tile in the colour of what it leads to, and app users looking for a policy to each
 * app's page. Every address starts at the site root, because the page can be served several
 * folders deep.
 */
export class NotFoundViewModel extends ViewModel<NotFoundViewState> {
    /** Where the page is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    constructor(details: {
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
        readonly copy: NotFoundCopy;
    }) {
        const { copy, routes } = details;
        const apps = copy.apps.links;
        // The homepage in the identity's cobalt, writing in the articles' sky, the résumé in navy
        // like the header's Résumé pill, and the games, experiments, in deep sky; anything else on
        // a neutral sheet. App colours stay on the apps' own pages.
        const tones = new Map<string, string>([
            [routes.home, 'tone-cobalt-deep'],
            [routes.writing, 'tone-sky'],
            [routes.resume, 'tone-navy'],
            [routes.games, 'tone-sky-deep'],
        ]);
        super({
            header: Islands.siteHeader({ page: null }),
            title: copy.title,
            intro: copy.intro,
            destinations: copy.destinations.map(destination => ({
                href: destination.href,
                label: destination.label,
                note: destination.note,
                tile: ['bento-tile', tones.get(destination.href) ?? ''].join(' ').trim(),
            })),
            apps: {
                intro: copy.apps.intro,
                // "Bounty, Multidex or Touché": a comma between the names and "or" before the last.
                links: apps.map((app, index) => ({
                    href: app.href,
                    label: app.label,
                    separator: index === 0 ? undefined : index === apps.length - 1 ? ' or ' : ', ',
                })),
                end: copy.apps.end,
            },
            footer: details.footer.create(null),
        });
        this.page = { path: routes.notFound, file: routes.fileOf(routes.notFound), ...PageLayouts.NOT_FOUND, metadata: details.metadata.notFound(copy.metadata) };
    }
}
