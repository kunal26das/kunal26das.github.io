import type { SectionVisibilitySource } from '../../application/port/SectionVisibilitySource.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { BrandCopy } from './copy/BrandCopy.ts';
import type { NavigationState } from './state/NavigationState.ts';

/**
 * The header's brand, main navigation and small-screen menu links. Links lead to the homepage's
 * sections (in-page on the homepage itself) and to the writing index; the link to the current page
 * is marked. On the homepage, once started, the main navigation also marks the section being read:
 * the first of Experience, Projects and About that is in the reading band.
 */
export class NavigationViewModel extends ViewModel<NavigationState> {
    private static readonly HOME = 'home';
    private static readonly ITEMS: readonly { readonly key: string; readonly label: string; readonly page: boolean }[] = [
        { key: 'experience', label: 'Experience', page: false },
        { key: 'projects', label: 'Projects', page: false },
        { key: 'writing', label: 'Writing', page: true },
        { key: 'about', label: 'About', page: false },
    ];
    /** The homepage sections the navigation tracks, in page order. */
    static readonly SECTIONS: readonly string[] = ['experience', 'projects', 'about'];

    private readonly page: string | null;
    private readonly sections: SectionVisibilitySource;
    private readonly details: { readonly brand: BrandCopy; readonly routes: SiteRoutes };
    private section: string | null = null;

    /** The page is "home", "writing", "privacy" or null for a page the navigation does not name. */
    constructor(page: string | null, sections: SectionVisibilitySource, details: { readonly brand: BrandCopy; readonly routes: SiteRoutes }) {
        super(NavigationViewModel.stateFor(page, null, details));
        this.page = page;
        this.sections = sections;
        this.details = details;
    }

    protected override onStart(): void {
        if (this.page !== NavigationViewModel.HOME) return;
        this.addCleanup(this.sections.observe(NavigationViewModel.SECTIONS, visible => {
            const section = NavigationViewModel.SECTIONS.find(id => visible.has(id)) ?? null;
            if (section === this.section) return;
            this.section = section;
            this.update({ links: NavigationViewModel.stateFor(this.page, section, this.details).links });
        }));
    }

    private static stateFor(page: string | null, section: string | null, details: { readonly brand: BrandCopy; readonly routes: SiteRoutes }): NavigationState {
        const { brand, routes } = details;
        const onHome = page === NavigationViewModel.HOME;
        const href = (item: { readonly key: string; readonly page: boolean }): string =>
            item.page ? routes.writing : routes.section(item.key, onHome);
        const isPage = (key: string): boolean => key === page;
        return {
            brand: { name: brand.name, mark: brand.mark, href: routes.home },
            links: NavigationViewModel.ITEMS.map(item => ({
                key: item.key,
                label: item.label,
                href: href(item),
                current: isPage(item.key) ? 'page' : !item.page && item.key === section ? 'location' : undefined,
            })),
            menuLinks: NavigationViewModel.ITEMS.map(item => ({
                key: item.key,
                label: item.label,
                href: href(item),
                current: isPage(item.key) ? 'page' : undefined,
            })),
            resumeHref: routes.resume,
            contactHref: routes.section('contact', onHome),
        };
    }
}
