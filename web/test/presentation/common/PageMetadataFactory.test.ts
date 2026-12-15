import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { PageMetadataFactory } from '../../../src/presentation/common/PageMetadataFactory.ts';
import { SiteRoutes } from '../../../src/presentation/common/SiteRoutes.ts';
import { ThemePalette } from '../../../src/presentation/common/ThemePalette.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const factory = (overrides: Partial<ConstructorParameters<typeof PageMetadataFactory>[0]> = {}): PageMetadataFactory =>
    new PageMetadataFactory({
        profile: PresentationFixture.getProfile(),
        site: { origin: 'https://example.com', socialImage: '/assets/images/social-card.png', socialImageAlt: 'Ada Example, platform engineer', feedTitle: 'Ada Example — Writing' },
        routes: new SiteRoutes(),
        palette: new ThemePalette('#aabbcc', '#112233'),
        themeBootScript: 'boot();',
        ...overrides,
    });

const homeCopy = PresentationFixture.homeCopy().metadata;
const writingCopy = PresentationFixture.writingCopy().metadata;
const notFoundCopy = PresentationFixture.notFoundCopy().metadata;
const notice = PresentationFixture.privacyNotice().execute();
const author = { '@type': 'Person', '@id': 'https://example.com/#person', name: 'Ada Example', url: 'https://example.com/' };

describe('PageMetadataFactory', () => {
    it('describes the homepage from its copy, titled "<name> — <title>", with Kunal as a Person', () => {
        const home = factory().home(homeCopy);
        assert.equal(home.title, 'Ada Example — Platform Engineer | Pune');
        assert.equal(home.socialTitle, 'Ada Example — Platform Engineer');
        assert.equal(home.description, 'Ada Example builds platforms at Acme and Globex.');
        assert.equal(home.socialDescription, 'Platforms.');
        assert.equal(home.canonical, 'https://example.com/');
        assert.equal(home.type, 'website');
        assert.equal(home.robots, undefined);
        assert.equal(home.publishedTime, undefined);
        assert.equal(home.skipLabel, 'Skip to content');
        assert.deepEqual(JSON.parse(home.jsonLd ?? ''), {
            '@context': 'https://schema.org',
            '@type': 'Person',
            '@id': 'https://example.com/#person',
            name: 'Ada Example',
            url: 'https://example.com/',
            email: 'mailto:ada@example.com',
            jobTitle: 'Platform Engineer',
            worksFor: { '@type': 'Organization', name: 'Acme' },
            alumniOf: { '@type': 'CollegeOrUniversity', name: 'Example University' },
            address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressCountry: 'IN' },
            sameAs: ['https://github.com/ada', 'https://linkedin.com/in/ada'],
            knowsAbout: ['Android', 'iOS'],
        });
    });

    it('names no employer in the Person between roles', () => {
        const profile = PresentationFixture.getProfile({ profile: PortfolioFixture.profile({ employer: null }) });
        const person = JSON.parse(factory({ profile }).home(homeCopy).jsonLd ?? '') as Record<string, unknown>;
        assert.equal('worksFor' in person, false);
        assert.equal(person['jobTitle'], 'Platform Engineer');
    });

    it('gives every page the shared fields: author, site name, feed, palette colours and boot script', () => {
        for (const page of [factory().home(homeCopy), factory().notFound(notFoundCopy), factory().privacy(notice)]) {
            assert.equal(page.author, 'Ada Example');
            assert.equal(page.siteName, 'Ada Example');
            assert.equal(page.feedTitle, 'Ada Example — Writing');
            assert.equal(page.feedHref, '/feed.xml');
            assert.deepEqual(page.themeColors, { light: '#aabbcc', dark: '#112233' });
            assert.equal(page.themeBootScript, 'boot();');
        }
        const home = factory().home(homeCopy);
        assert.equal(home.image, 'https://example.com/assets/images/social-card.png');
        assert.equal(home.imageAlt, 'Ada Example, platform engineer');
    });

    it('describes the writing index as a Blog listing the articles in the order given', () => {
        const articles = [ArticleFixture.article({ slug: 'newer', pageTitle: 'Newer, in full' }), ArticleFixture.article({ slug: 'older', published: CalendarDate.parse('2026-07-20') })];
        const writing = factory().writing(writingCopy, articles);
        assert.equal(writing.title, 'Writing — Ada Example');
        assert.equal(writing.description, 'Ada Example writes about platforms.');
        assert.equal(writing.socialTitle, writing.title);
        assert.equal(writing.socialDescription, writing.description);
        assert.equal(writing.canonical, 'https://example.com/blog/');
        assert.equal(writing.skipLabel, 'Skip to writing');
        assert.deepEqual(JSON.parse(writing.jsonLd ?? ''), {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'Ada Example — Writing',
            url: 'https://example.com/blog/',
            author,
            blogPost: [
                { '@type': 'BlogPosting', headline: 'Newer, in full', datePublished: '2026-09-09', url: 'https://example.com/blog/newer/' },
                { '@type': 'BlogPosting', headline: 'A sample: the full title', datePublished: '2026-07-20', url: 'https://example.com/blog/older/' },
            ],
        });
    });

    it('describes an article with its own card, type, date and structured data', () => {
        const article = factory().article(ArticleFixture.article({ socialDescription: 'For sharing.' }));
        assert.equal(article.title, 'A sample: the full title — Ada Example');
        assert.equal(article.socialTitle, 'A sample: the full title');
        assert.equal(article.description, 'A description of the sample for search results.');
        assert.equal(article.socialDescription, 'For sharing.');
        assert.equal(article.canonical, 'https://example.com/blog/sample-article/');
        assert.equal(article.image, 'https://example.com/assets/images/social/sample-article.png');
        assert.equal(article.imageAlt, 'A sample, an article by Ada Example');
        assert.equal(article.type, 'article');
        assert.equal(article.publishedTime, '2026-09-09');
        assert.equal(article.skipLabel, 'Skip to article');
        assert.deepEqual(JSON.parse(article.jsonLd ?? ''), {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: 'A sample: the full title',
            description: 'A description of the sample for search results.',
            datePublished: '2026-09-09',
            dateModified: '2026-09-09',
            author,
            image: 'https://example.com/assets/images/social/sample-article.png',
            url: 'https://example.com/blog/sample-article/',
            mainEntityOfPage: 'https://example.com/blog/sample-article/',
            keywords: ['Testing', 'Samples'],
            inLanguage: 'en',
        });
    });

    it('shares an article with its summary when it has no social description', () => {
        assert.equal(factory().article(ArticleFixture.article()).socialDescription, 'A summary of the sample.');
    });

    it('describes the privacy notice as a WebPage modified on its update date', () => {
        const privacy = factory().privacy(notice);
        assert.equal(privacy.title, 'Portfolio privacy and storage — Ada Example');
        assert.equal(privacy.description, 'How Ada Example’s portfolio keeps preferences.');
        assert.equal(privacy.socialDescription, 'Preferences and hosting.');
        assert.equal(privacy.canonical, 'https://example.com/privacy/');
        assert.equal(privacy.skipLabel, 'Skip to privacy information');
        assert.deepEqual(JSON.parse(privacy.jsonLd ?? ''), {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Portfolio privacy and storage',
            url: 'https://example.com/privacy/',
            dateModified: '2026-11-26',
            author,
        });
    });

    it('keeps the 404 page out of search, with no address or structured data', () => {
        const notFound = factory().notFound(notFoundCopy);
        assert.equal(notFound.title, 'Page not found — Ada Example');
        assert.equal(notFound.description, 'There is no page here.');
        assert.equal(notFound.robots, 'noindex');
        assert.equal(notFound.canonical, undefined);
        assert.equal(notFound.jsonLd, undefined);
        assert.equal(notFound.type, 'website');
    });

    it('takes every address from the routes', () => {
        const routes = Object.assign(Object.create(SiteRoutes.prototype) as SiteRoutes, { home: '/', writing: '/notes/', privacy: '/policy/', feed: '/notes.xml' });
        const moved = factory({ routes });
        assert.equal(moved.writing(writingCopy, []).canonical, 'https://example.com/notes/');
        assert.equal(moved.privacy(notice).canonical, 'https://example.com/policy/');
        assert.equal(moved.article(ArticleFixture.article()).canonical, 'https://example.com/notes/sample-article/');
        assert.equal(moved.home(homeCopy).feedHref, '/notes.xml');
    });

    it('escapes "<" so structured data cannot close its script element', () => {
        const article = factory().article(ArticleFixture.article({ description: 'Ends </script><b>' }));
        assert.ok(!(article.jsonLd ?? '').includes('<'));
        assert.equal(JSON.parse(article.jsonLd ?? '').description, 'Ends </script><b>');
    });

    it('rejects an origin with a path or trailing slash, and an empty boot script', () => {
        const site = { origin: 'https://example.com/', socialImage: '/card.png', socialImageAlt: 'Card', feedTitle: 'Feed' };
        assert.throws(() => factory({ site }), RangeError);
        assert.throws(() => factory({ site: { ...site, origin: 'http://example.com' } }), RangeError);
        assert.throws(() => factory({ themeBootScript: ' ' }), RangeError);
    });
});
