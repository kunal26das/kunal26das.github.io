import type { Profile } from '../../domain/model/Profile.ts';
import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { SiteFooterState } from '../viewmodel/state/SiteFooterState.ts';
import type { SiteRoutes } from './SiteRoutes.ts';

/**
 * The portfolio footer shared by the homepage, writing index, articles, privacy notice and 404
 * page: a copyright line, then Writing, the RSS feed, Games, Privacy and GitHub, with Writing or
 * Privacy marked as the current page where it is one.
 */
export class SiteFooterFactory {
    private readonly profile: Profile;
    private readonly year: number;
    private readonly routes: SiteRoutes;

    /** The year is the one the site was built in. */
    constructor(profile: GetProfile, year: number, routes: SiteRoutes) {
        if (!Number.isInteger(year)) throw new RangeError(`The footer year must be a whole number, not ${year}.`);
        this.profile = profile.execute();
        this.year = year;
        this.routes = routes;
    }

    /** The footer for a page: "writing" and "privacy" mark their link; any other page marks none. */
    create(page: string | null): SiteFooterState {
        const current = (key: string): 'page' | undefined => (key === page ? 'page' : undefined);
        return {
            copyright: `© ${this.year} ${this.profile.name}, ${this.profile.locality}`,
            links: [
                { label: 'Writing', href: this.routes.writing, current: current('writing') },
                { label: 'RSS feed', href: this.routes.feed, current: undefined },
                { label: 'Games', href: this.routes.games, current: undefined },
                { label: 'Privacy', href: this.routes.privacy, current: current('privacy') },
                { label: 'GitHub', href: this.profile.github, current: undefined },
            ],
        };
    }
}
