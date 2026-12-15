import { ThemeBootScript } from '../../src/adapters/browser/ThemeBootScript.ts';
import { StaticArticleRepository } from '../../src/adapters/content/StaticArticleRepository.ts';
import { StaticPortfolioRepository } from '../../src/adapters/content/StaticPortfolioRepository.ts';
import { FindArticle } from '../../src/application/usecase/FindArticle.ts';
import { GetPortfolioOverview } from '../../src/application/usecase/GetPortfolioOverview.ts';
import { GetPrivacyNotice } from '../../src/application/usecase/GetPrivacyNotice.ts';
import { GetProfile } from '../../src/application/usecase/GetProfile.ts';
import { ListArticles } from '../../src/application/usecase/ListArticles.ts';
import { CalendarDate } from '../../src/domain/model/CalendarDate.ts';
import { NoticeSection } from '../../src/domain/model/NoticeSection.ts';
import { PrivacyNotice } from '../../src/domain/model/PrivacyNotice.ts';
import type { Profile } from '../../src/domain/model/Profile.ts';
import { ArticleSummaryFormatter } from '../../src/presentation/common/ArticleSummaryFormatter.ts';
import { DateFormatter } from '../../src/presentation/common/DateFormatter.ts';
import { FigureFit } from '../../src/presentation/common/FigureFit.ts';
import { ModuleGridLayout } from '../../src/presentation/common/ModuleGridLayout.ts';
import { PageMetadataFactory } from '../../src/presentation/common/PageMetadataFactory.ts';
import { SiteFooterFactory } from '../../src/presentation/common/SiteFooterFactory.ts';
import { SiteRoutes } from '../../src/presentation/common/SiteRoutes.ts';
import { ThemePalette } from '../../src/presentation/common/ThemePalette.ts';
import type { BrandCopy } from '../../src/presentation/viewmodel/copy/BrandCopy.ts';
import type { HomeCopy } from '../../src/presentation/viewmodel/copy/HomeCopy.ts';
import type { NotFoundCopy } from '../../src/presentation/viewmodel/copy/NotFoundCopy.ts';
import type { WritingCopy } from '../../src/presentation/viewmodel/copy/WritingCopy.ts';
import { ArticleFixture } from './ArticleFixture.ts';
import { PortfolioFixture } from './PortfolioFixture.ts';

/** Use cases, formatters and page copy over the small fixture content, for presentation tests. */
export class PresentationFixture {
    static readonly ORIGIN = 'https://example.com';
    static readonly YEAR = 2026;
    static readonly SITE = Object.freeze({
        origin: PresentationFixture.ORIGIN,
        socialImage: '/assets/images/card.png',
        socialImageAlt: 'Ada Example, platform engineer',
        feedTitle: 'Ada Example — Writing',
    });

    static overview(overrides: Record<string, unknown> = {}): GetPortfolioOverview {
        return new GetPortfolioOverview(new StaticPortfolioRepository(PortfolioFixture.records(overrides)));
    }

    static getProfile(overrides: Record<string, unknown> = {}): GetProfile {
        return new GetProfile(new StaticPortfolioRepository(PortfolioFixture.records(overrides)));
    }

    static profile(): Profile {
        return PresentationFixture.getProfile().execute();
    }

    /** Two articles: an older one that shows only its month, and a newer one. */
    static articleRepository(): StaticArticleRepository {
        return new StaticArticleRepository(
            [
                ArticleFixture.record({ slug: 'older', title: 'Older', published: '2026-07-20', datePrecision: 'month', readingTime: 4 }),
                ArticleFixture.record({ slug: 'newer', title: 'Newer', published: '2026-09-09', readingTime: 5, topic: 'Kotlin' }),
            ],
            ArticleFixture.bodies('older', 'newer'),
        );
    }

    static listArticles(): ListArticles {
        return new ListArticles(PresentationFixture.articleRepository());
    }

    static findArticle(): FindArticle {
        return new FindArticle(PresentationFixture.articleRepository());
    }

    static privacyNotice(overrides: Partial<ConstructorParameters<typeof PrivacyNotice>[0]> = {}): GetPrivacyNotice {
        const notice = new PrivacyNotice({
            title: 'Privacy and storage',
            pageTitle: 'Portfolio privacy and storage',
            subtitle: 'What happens when you visit',
            description: 'How Ada Example’s portfolio keeps preferences.',
            socialDescription: 'Preferences and hosting.',
            updated: CalendarDate.parse('2026-11-26'),
            sections: [new NoticeSection('scope', 'Which pages this covers'), new NoticeSection('storage', 'Browser preferences')],
            body: '<h2 id="scope">Which pages this covers</h2><h2 id="storage">Browser preferences</h2>',
            ...overrides,
        });
        return new GetPrivacyNotice({ notice: () => notice });
    }

    static dates(): DateFormatter {
        return new DateFormatter();
    }

    static summaries(): ArticleSummaryFormatter {
        return new ArticleSummaryFormatter(PresentationFixture.dates());
    }

    static moduleGrids(): ModuleGridLayout {
        return new ModuleGridLayout();
    }

    static fits(): FigureFit {
        return new FigureFit();
    }

    static routes(): SiteRoutes {
        return new SiteRoutes();
    }

    static footer(): SiteFooterFactory {
        return new SiteFooterFactory(PresentationFixture.getProfile(), PresentationFixture.YEAR, PresentationFixture.routes());
    }

    static metadata(): PageMetadataFactory {
        return new PageMetadataFactory({
            profile: PresentationFixture.getProfile(),
            site: PresentationFixture.SITE,
            routes: PresentationFixture.routes(),
            palette: ThemePalette.SITE,
            themeBootScript: new ThemeBootScript().source,
        });
    }

    /** What every page view model takes besides its own use cases and copy. */
    static pageTools(): {
        readonly profile: GetProfile;
        readonly origin: string;
        readonly summaries: ArticleSummaryFormatter;
        readonly footer: SiteFooterFactory;
        readonly metadata: PageMetadataFactory;
        readonly routes: SiteRoutes;
    } {
        return {
            profile: PresentationFixture.getProfile(),
            origin: PresentationFixture.ORIGIN,
            summaries: PresentationFixture.summaries(),
            footer: PresentationFixture.footer(),
            metadata: PresentationFixture.metadata(),
            routes: PresentationFixture.routes(),
        };
    }

    static brand(): BrandCopy {
        return { name: 'Ada Example', mark: 'AE' };
    }

    static homeCopy(): HomeCopy {
        return {
            metadata: { title: 'Platform Engineer | Pune', socialTitle: 'Platform Engineer', description: 'Ada Example builds platforms at Acme and Globex.', socialDescription: 'Platforms.' },
            hero: {
                role: 'Platform Engineer, Pune',
                title: 'Platforms.',
                lede: 'Six years of platforms.',
                rank: { value: '#1', text: 'contributor at Acme.' },
                resume: 'Read my résumé',
                email: 'Email me',
            },
            profiles: { linkedIn: 'LinkedIn', github: 'GitHub' },
            stack: {
                title: 'The Acme app,',
                subtitle: 'where I work now',
                features: 'Features',
                layers: 'Layers I run',
                runtimes: 'Runtimes',
                work: { built: 'Built', ran: 'Ran' },
                caption: 'Solid layers are mine.',
            },
            experience: { title: 'Experience', intro: 'Roles.', legend: 'Solid: mine.', dateSeparator: ' to ', stackLabel: 'Built with', more: 'The full record' },
            projects: { title: 'Projects', intro: 'Apps.', apps: 'Apps on Google Play', experiments: 'Libraries', more: 'Everything else' },
            writing: { title: 'Writing', intro: 'Articles.', outline: 'In this article', all: 'All writing', feed: 'RSS feed' },
            about: {
                title: 'About',
                lead: 'About me.',
                text: 'Simpler code.',
                educationTitle: 'Education',
                degree: 'B.Tech',
                school: 'Example University, 2015 to 2019',
                skills: 'Skills',
            },
            contact: { title: 'Get in touch', intro: 'Email me.', resume: 'Résumé', meta: 'Pune, India.' },
        };
    }

    static writingCopy(): WritingCopy {
        return {
            metadata: { title: 'Writing', description: 'Ada Example writes about platforms.' },
            title: 'Writing',
            intro: 'Deep dives.',
            notes: { title: 'About these articles', text: 'Snapshots.', correction: { before: 'Found an error? ', link: 'Email me', after: ' with the link.' } },
            feed: { title: 'Follow by RSS', intro: 'Add the feed.', open: 'Open the RSS feed', copy: 'Copy feed address', copied: 'Feed address copied.' },
        };
    }

    static notFoundCopy(): NotFoundCopy {
        return {
            metadata: { title: 'Page not found', description: 'There is no page here.' },
            title: 'There’s no page at this address',
            intro: 'It may have moved.',
            destinations: [
                { href: '/', label: 'Home', note: 'Experience and contact details' },
                { href: '/blog/', label: 'Writing', note: 'Articles' },
            ],
            apps: {
                intro: 'Looking for an app’s policies? Start from its page: ',
                links: [{ href: '/one/', label: 'One' }, { href: '/two/', label: 'Two' }, { href: '/three/', label: 'Three' }],
                end: '.',
            },
        };
    }
}
