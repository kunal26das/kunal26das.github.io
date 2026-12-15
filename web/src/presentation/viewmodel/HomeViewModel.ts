import type { Article } from '../../domain/model/Article.ts';
import type { ColourFamily } from '../../domain/model/ColourFamily.ts';
import type { FigureSet } from '../../domain/model/FigureSet.ts';
import type { KeyFigure } from '../../domain/model/KeyFigure.ts';
import type { Link } from '../../domain/model/Link.ts';
import type { Profile } from '../../domain/model/Profile.ts';
import type { Project } from '../../domain/model/Project.ts';
import type { Role } from '../../domain/model/Role.ts';
import type { PortfolioOverview } from '../../application/model/PortfolioOverview.ts';
import type { GetPortfolioOverview } from '../../application/usecase/GetPortfolioOverview.ts';
import type { ListArticles } from '../../application/usecase/ListArticles.ts';
import type { ArticleSummaryFormatter } from '../common/ArticleSummaryFormatter.ts';
import type { DateFormatter } from '../common/DateFormatter.ts';
import type { FigureFit } from '../common/FigureFit.ts';
import { Islands } from '../common/Islands.ts';
import type { ModuleGridLayout } from '../common/ModuleGridLayout.ts';
import { PageLayouts } from '../common/PageLayouts.ts';
import type { PageMetadataFactory } from '../common/PageMetadataFactory.ts';
import type { SiteFooterFactory } from '../common/SiteFooterFactory.ts';
import type { SiteRoutes } from '../common/SiteRoutes.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { HomeCopy } from './copy/HomeCopy.ts';
import type { FigureState } from './state/FigureState.ts';
import type { HomeViewState } from './state/HomeViewState.ts';
import type { LinkState } from './state/LinkState.ts';
import type { PageDescriptor } from './state/PageDescriptor.ts';
import type { PlatformStackState } from './state/PlatformStackState.ts';
import type { RoleState } from './state/RoleState.ts';

/**
 * The homepage, for hiring managers, as a bento of tiles: the hero (headline, the "#1" figure, the
 * city and the platform stack Kunal works on now), his experience in the résumé's default view (each
 * role in its employer's colour family, its strongest figures in tiles of their own), his apps with
 * their screenshots and his libraries, the newest writing, About and contact. Its state is built
 * once, at build time, from the portfolio overview, the article list and the page's copy; the
 * views only render it.
 */
export class HomeViewModel extends ViewModel<HomeViewState> {
    static readonly PAGE = 'home';
    /**
     * The screenshots' intrinsic size: a 9:16 phone screen at twice the widest the page shows it
     * (about 200px), which is the size the images under /assets/images/projects/ are published at.
     */
    static readonly SCREEN: { readonly width: number; readonly height: number } = Object.freeze({ width: 405, height: 720 });
    /** The app icons' intrinsic size: twice the largest the page shows them at (112px for an app without screenshots). */
    static readonly ICON = 256;
    /** The libraries' tones in order, all in the sky family, so no two neighbouring tiles share one. */
    static readonly EXPERIMENT_TONES: readonly string[] = Object.freeze(['tone-sky-deep', 'tone-sky', 'tone-sky-tint', 'tone-sky', 'tone-sky-deep']);
    /** The words after a figure that end a sentence; a set whose figures all lack one is a compact row of labels. */
    private static readonly SENTENCE_END = /[.!?]["”’]?$/;

    /** Where the homepage is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    constructor(details: {
        readonly overview: GetPortfolioOverview;
        readonly articles: ListArticles;
        readonly summaries: ArticleSummaryFormatter;
        readonly dates: DateFormatter;
        readonly moduleGrids: ModuleGridLayout;
        readonly fits: FigureFit;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
        readonly copy: HomeCopy;
    }) {
        super(HomeViewModel.stateOf(details.overview.execute(), details.articles.execute(), details));
        const routes = details.routes;
        this.page = { path: routes.home, file: routes.fileOf(routes.home), ...PageLayouts.HOME, metadata: details.metadata.home(details.copy.metadata) };
    }

    private static stateOf(
        overview: PortfolioOverview,
        articles: readonly Article[],
        tools: {
            readonly summaries: ArticleSummaryFormatter;
            readonly dates: DateFormatter;
            readonly moduleGrids: ModuleGridLayout;
            readonly fits: FigureFit;
            readonly footer: SiteFooterFactory;
            readonly routes: SiteRoutes;
            readonly copy: HomeCopy;
        },
    ): HomeViewState {
        const { copy, routes, fits } = tools;
        const profile = overview.profile;
        const mailto = `mailto:${profile.email}`;
        return {
            header: Islands.siteHeader({ page: HomeViewModel.PAGE }),
            hero: {
                name: profile.name,
                role: copy.hero.role,
                title: copy.hero.title,
                lede: copy.hero.lede,
                resume: { label: copy.hero.resume, href: routes.resume },
                email: { label: copy.hero.email, href: mailto },
                rank: { value: copy.hero.rank.value, text: copy.hero.rank.text, fit: fits.of(copy.hero.rank.value) },
                city: HomeViewModel.cityOf(profile),
            },
            profiles: [
                { label: copy.profiles.linkedIn, href: profile.linkedIn },
                { label: copy.profiles.github, href: profile.github },
            ],
            stack: HomeViewModel.stackOf(overview, copy),
            experience: {
                title: copy.experience.title,
                intro: copy.experience.intro,
                legend: copy.experience.legend,
                legendGrid: tools.moduleGrids.layout(2, 1),
                more: { label: copy.experience.more, href: routes.resume },
            },
            roles: overview.roles.map((role, index) => HomeViewModel.roleOf(role, index, tools)),
            projects: {
                title: copy.projects.title,
                intro: copy.projects.intro,
                appsTitle: copy.projects.apps,
                experimentsTitle: copy.projects.experiments,
                github: { title: copy.projects.more, link: { label: profile.github.replace(/^https:\/\//, ''), href: profile.github } },
            },
            apps: overview.apps.map(app => HomeViewModel.appOf(app)),
            experiments: overview.experiments.map((project, index) => ({
                name: project.name,
                className: `bento-tile experiment ${HomeViewModel.EXPERIMENT_TONES[index % HomeViewModel.EXPERIMENT_TONES.length] ?? 'tone-sky'}`,
                description: project.description,
                links: HomeViewModel.linksOf(project.links),
            })),
            writing: {
                title: copy.writing.title,
                intro: copy.writing.intro,
                outline: copy.writing.outline,
                all: { label: copy.writing.all, href: routes.writing },
                feed: { label: copy.writing.feed, href: routes.feed },
            },
            articles: articles.map((article, index) => ({
                slug: article.slug,
                className: `bento-tile article-tile ${index === 0 ? 'newest ' : ''}${tools.summaries.tile(index)}`,
                href: routes.article(article.slug),
                topic: article.topic,
                title: article.title,
                summary: article.summary,
                date: tools.summaries.listDate(article),
                readingTime: tools.summaries.readingTime(article),
                sections: index === 0
                    ? article.sections.map(section => ({ label: section.title, href: `${routes.article(article.slug)}#${section.id}` }))
                    : [],
            })),
            about: {
                title: copy.about.title,
                lead: copy.about.lead,
                text: copy.about.text,
                educationTitle: copy.about.educationTitle,
                degree: copy.about.degree,
                school: copy.about.school,
                skillsTitle: copy.about.skills,
            },
            skills: overview.skills.map(skill => ({ area: skill.area, detail: skill.detail })),
            contact: {
                title: copy.contact.title,
                intro: copy.contact.intro,
                email: { label: profile.email, href: mailto },
                resume: { label: copy.contact.resume, href: routes.resume },
                meta: copy.contact.meta,
            },
            footer: tools.footer.create(HomeViewModel.PAGE),
        };
    }

    /** The city tile's island: the city, and the time zone whose offset it states and whose time it tells. */
    private static cityOf(profile: Profile): HomeViewState['hero']['city'] {
        const zone = profile.timeZone;
        return Islands.localTime({ city: profile.locality, timeZone: { id: zone.id, name: zone.name, utcOffset: zone.utcOffset } });
    }

    /** Layers assemble from the base upwards, the order a build runs in: the base first, the features last. */
    private static stackOf(overview: PortfolioOverview, copy: HomeCopy): PlatformStackState {
        const { features, layers, runtimes } = overview.platformStack;
        return {
            title: copy.stack.title,
            subtitle: copy.stack.subtitle,
            featuresLabel: copy.stack.features,
            featuresOrder: layers.length + 1,
            features,
            layersLabel: copy.stack.layers,
            layers: layers.map((layer, index) => ({
                key: layer.evidenceId,
                href: `#${layer.evidenceId}`,
                name: layer.name,
                proof: layer.proof,
                work: layer.work === 'built' ? copy.stack.work.built : copy.stack.work.ran,
                order: layers.length - index,
            })),
            runtimesLabel: copy.stack.runtimes,
            baseOrder: 0,
            runtimes,
            caption: copy.stack.caption,
        };
    }

    /**
     * A role as a block of tiles: the role tile, which also holds the role's points; a figure tile
     * for each primary figure (a group's figure first, with the group's anchor, title and other
     * points); and one list tile for the supporting figures and the groups without a figure.
     * Alternate roles mirror the layout, so the role tiles zigzag down the page.
     */
    private static roleOf(
        role: Role,
        index: number,
        tools: { readonly dates: DateFormatter; readonly moduleGrids: ModuleGridLayout; readonly fits: FigureFit; readonly copy: HomeCopy },
    ): RoleState {
        const { start, end } = role.period;
        const leading = [
            ...role.groups.flatMap(group => (group.figure === null ? [] : [{ key: group.id, id: group.id as string | undefined, label: group.figure.label ?? group.title, figure: group.figure, points: group.points }])),
            ...role.figures.map((figure, position) => ({ key: `${role.id}-figure-${position}`, id: undefined, label: figure.label, figure, points: [] as readonly string[] })),
        ];
        const fit = leading.length === 0 ? 0 : tools.fits.widest(leading.map(tile => tile.figure.value));
        const groups = role.groups
            .filter(group => group.figure === null)
            .map(group => ({ id: group.id, titleId: `${group.id}-title`, title: group.title, points: group.points }));
        const sets = role.supporting.map((set, position) => HomeViewModel.setOf(set, `${role.id}-set-${position}`, tools.fits));
        const tone = HomeViewModel.toneOf(role.family);
        return {
            id: role.id,
            className: `bento role-block figures-${Math.min(leading.length, 3)}${index % 2 === 1 ? ' flip' : ''}`,
            tiles: {
                role: `bento-tile rank-hero role-tile ${tone}`,
                figure: `bento-tile stat role-figure ${tone}-deep`,
                more: `bento-tile role-more ${tone}-tint`,
            },
            company: role.company,
            title: role.title,
            start: { iso: start.iso, label: tools.dates.abbreviated(start) },
            end: { iso: end?.iso, label: tools.dates.periodEnd(end) },
            dateSeparator: tools.copy.experience.dateSeparator,
            place: role.place,
            context: role.context,
            modules: { grid: tools.moduleGrids.layout(role.modules.total, role.modules.owned), caption: role.modules.caption },
            stack: role.stack,
            stackLabel: tools.copy.experience.stackLabel,
            links: role.links.length > 0 ? HomeViewModel.linksOf(role.links) : undefined,
            notes: role.points,
            figures: leading.map(tile => ({
                key: tile.key,
                id: tile.id,
                label: tile.label ?? undefined,
                figure: HomeViewModel.figureOf(tile.figure, fit),
                points: tile.points,
            })),
            more: sets.length + groups.length === 0 ? undefined : { sets, groups },
        };
    }

    /** Supporting figures that read together: one fit for the set, and a compact row when each figure's words are a label. */
    private static setOf(set: FigureSet, key: string, fits: FigureFit): NonNullable<RoleState['more']>['sets'][number] {
        const fit = fits.widest(set.figures.map(figure => figure.value));
        const labels = set.figures.every(figure => !HomeViewModel.SENTENCE_END.test(figure.text));
        return {
            key,
            className: labels ? 'stat-list compact' : 'stat-list',
            label: set.label ?? undefined,
            figures: set.figures.map(figure => HomeViewModel.figureOf(figure, fit)),
        };
    }

    private static figureOf(figure: KeyFigure, fit: number): FigureState {
        return { value: figure.value, text: figure.text, fit };
    }

    /** The tone class of a colour family's fill; its deep shade and tint add "-deep" and "-tint". */
    private static toneOf(family: ColourFamily): string {
        return `tone-${family.name}`;
    }

    /** An app tile: its icon, if the page shows it, and its screenshots at their published size. */
    private static appOf(app: Project): HomeViewState['apps'][number] {
        return {
            id: app.id ?? undefined,
            className: HomeViewModel.appClassOf(app.screens.length),
            name: app.name,
            icon: app.icon ?? undefined,
            iconSize: HomeViewModel.ICON,
            builtWith: app.builtWith ?? undefined,
            description: app.description,
            links: HomeViewModel.linksOf(app.links),
            screens: app.screens.map(screen => ({ image: screen.image, description: screen.description, ...HomeViewModel.SCREEN })),
        };
    }

    /** An app tile's classes: with screenshots, and one screenshot sits beside the words rather than below them. */
    private static appClassOf(screens: number): string {
        if (screens === 0) return 'bento-tile app-tile';
        return screens === 1 ? 'bento-tile app-tile has-screens one-screen' : 'bento-tile app-tile has-screens';
    }

    private static linksOf(links: readonly Link[]): readonly LinkState[] {
        return links.map(link => ({ label: link.label, href: link.href }));
    }
}
