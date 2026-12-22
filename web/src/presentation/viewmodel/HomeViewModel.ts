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
 * city and the platform stack of his last full-time role), every role the résumé describes (each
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
    /** Counts, written with a thousands separator. */
    private static readonly COUNT = new Intl.NumberFormat('en-GB');

    /** Where the homepage is published, how it is styled and how it is described. */
    readonly page: PageDescriptor;

    constructor(details: {
        readonly overview: GetPortfolioOverview;
        readonly articles: ListArticles;
        readonly summaries: ArticleSummaryFormatter;
        readonly dates: DateFormatter;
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
                more: { label: copy.experience.more, href: routes.resume },
            },
            roles: overview.roles.map(role => HomeViewModel.roleOf(role, tools)),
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
     * A role as a role tile across the row and one row of figure tiles. The role tile holds the
     * role's points and its groups without a figure. The row holds a tile for each primary figure
     * (a group's figure first, with the group's anchor, title and other points) in the family's
     * deep shade, then a tile for each supporting figure on its tint; a set whose figures' words
     * are only labels shares one compact tile. Every figure with a tile of its own takes the row's
     * one fit, so the row's figures render at one size and its tiles end level.
     */
    private static roleOf(
        role: Role,
        tools: { readonly dates: DateFormatter; readonly fits: FigureFit; readonly copy: HomeCopy },
    ): RoleState {
        const { start, end } = role.period;
        const tone = HomeViewModel.toneOf(role.family);
        const deep = `bento-tile stat role-figure ${tone}-deep`;
        const tint = `bento-tile stat role-figure ${tone}-tint`;
        const primary = [
            ...role.groups.flatMap(group => (group.figure === null ? [] : [{
                key: group.id, id: group.id as string | undefined, className: deep,
                label: group.figure.label ?? group.title, figures: [group.figure], points: group.points, compact: false,
            }])),
            ...role.figures.map((figure, position) => ({
                key: `${role.id}-figure-${position}`, id: undefined, className: deep,
                label: figure.label, figures: [figure], points: [] as readonly string[], compact: false,
            })),
        ];
        const supporting = role.supporting.flatMap((set, position) => {
            const key = `${role.id}-set-${position}`;
            if (HomeViewModel.isCompact(set)) {
                return [{ key, id: undefined, className: `${tint} compact`, label: set.label, figures: set.figures, points: [] as readonly string[], compact: true }];
            }
            return set.figures.map((figure, index) => ({
                key: `${key}-${index}`, id: undefined, className: tint,
                label: index === 0 ? set.label : null, figures: [figure], points: [] as readonly string[], compact: false,
            }));
        });
        const tiles = [...primary, ...supporting];
        const singles = tiles.filter(tile => !tile.compact).flatMap(tile => tile.figures.map(figure => figure.value));
        const fit = singles.length === 0 ? 0 : tools.fits.widest(singles);
        const owned = HomeViewModel.countOf(role.modules.owned);
        const total = HomeViewModel.countOf(role.modules.total);
        return {
            id: role.id,
            className: 'role-block',
            tileClassName: `bento-tile rank-hero role-tile ${tone}`,
            company: role.company,
            title: role.title,
            start: { iso: start.iso, label: tools.dates.abbreviated(start) },
            end: { iso: end?.iso, label: tools.dates.periodEnd(end) },
            dateSeparator: tools.copy.experience.dateSeparator,
            place: role.place,
            context: role.context,
            codebase: { owned, total, label: `${owned}${tools.copy.experience.shareSeparator}${total}`, caption: role.modules.caption },
            stack: role.stack,
            stackLabel: tools.copy.experience.stackLabel,
            links: role.links.length > 0 ? HomeViewModel.linksOf(role.links) : undefined,
            notes: role.points,
            groups: role.groups
                .filter(group => group.figure === null)
                .map(group => ({ id: group.id, titleId: `${group.id}-title`, title: group.title, points: group.points })),
            figures: {
                className: `role-figures count-${tiles.length}`,
                tiles: tiles.map(tile => {
                    // A compact tile sets its figures side by side, each sized to its own column.
                    const tileFit = tile.compact ? tools.fits.widest(tile.figures.map(figure => figure.value)) : fit;
                    return {
                        key: tile.key,
                        id: tile.id,
                        className: tile.className,
                        label: tile.label ?? undefined,
                        figures: tile.figures.map(figure => HomeViewModel.figureOf(figure, tileFit)),
                        points: tile.points,
                    };
                }),
            },
        };
    }

    /** A set whose figures' words are all labels rather than sentences ("Gradle modules", "screens"). */
    private static isCompact(set: FigureSet): boolean {
        return set.figures.length > 1 && set.figures.every(figure => !HomeViewModel.SENTENCE_END.test(figure.text));
    }

    /** A count as the page writes it, with thousands separated: "14", "1,246". */
    private static countOf(count: number): string {
        return HomeViewModel.COUNT.format(count);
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
