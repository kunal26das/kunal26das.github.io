import type { Article } from '../../domain/model/Article.ts';
import type { PrivacyNotice } from '../../domain/model/PrivacyNotice.ts';
import type { Profile } from '../../domain/model/Profile.ts';
import type { GetProfile } from '../../application/usecase/GetProfile.ts';
import type { PageMetadata } from '../viewmodel/state/PageMetadata.ts';
import type { SiteRoutes } from './SiteRoutes.ts';
import type { ThemePalette } from './ThemePalette.ts';

/**
 * Describes each portfolio page for browsers, search engines and social previews: its title and
 * description, canonical address, Open Graph and Twitter cards, structured data, theme colours and
 * the head script that applies a saved theme before the first paint. The words come from the
 * pages' content records and the facts from the profile; this factory only puts them in place, so
 * every page gets every field and the document view renders only what it is given. Every page but
 * the homepage is titled "<page> — <name>".
 */
export class PageMetadataFactory {
    private static readonly SCHEMA = 'https://schema.org';

    private readonly profile: Profile;
    private readonly origin: string;
    private readonly socialImage: string;
    private readonly socialImageAlt: string;
    private readonly feedTitle: string;
    private readonly routes: SiteRoutes;
    private readonly palette: ThemePalette;
    private readonly themeBootScript: string;

    /**
     * The origin has no trailing slash; the social image is the site-wide card's path on it, and
     * its alternative text describes it; the boot script is the browser adapter's ThemeBootScript.
     */
    constructor(details: {
        readonly profile: GetProfile;
        readonly site: { readonly origin: string; readonly socialImage: string; readonly socialImageAlt: string; readonly feedTitle: string };
        readonly routes: SiteRoutes;
        readonly palette: ThemePalette;
        readonly themeBootScript: string;
    }) {
        const origin = details.site.origin;
        if (!/^https:\/\/[^/\s]+$/.test(origin)) {
            throw new RangeError(`The site origin must be an https:// origin without a path, not "${origin}".`);
        }
        if (details.themeBootScript.trim() === '') throw new RangeError('The theme boot script must not be empty.');
        this.profile = details.profile.execute();
        this.origin = origin;
        this.socialImage = this.url(details.site.socialImage);
        this.socialImageAlt = details.site.socialImageAlt;
        this.feedTitle = details.site.feedTitle;
        this.routes = details.routes;
        this.palette = details.palette;
        this.themeBootScript = details.themeBootScript;
    }

    /** The homepage, titled "<name> — <title>", whose structured data describes Kunal as a Person. */
    home(copy: { readonly title: string; readonly socialTitle: string; readonly description: string; readonly socialDescription: string }): PageMetadata {
        const name = this.profile.name;
        return this.page({
            title: `${name} — ${copy.title}`,
            socialTitle: `${name} — ${copy.socialTitle}`,
            description: copy.description,
            socialDescription: copy.socialDescription,
            canonical: this.url(this.routes.home),
            jsonLd: { '@context': PageMetadataFactory.SCHEMA, ...this.person() },
        });
    }

    /** The writing index, whose structured data lists the articles in the order given (newest first). */
    writing(copy: { readonly title: string; readonly description: string }, articles: readonly Article[]): PageMetadata {
        return this.page({
            title: this.titled(copy.title),
            description: copy.description,
            canonical: this.url(this.routes.writing),
            skipLabel: 'Skip to writing',
            jsonLd: {
                '@context': PageMetadataFactory.SCHEMA,
                '@type': 'Blog',
                name: this.feedTitle,
                url: this.url(this.routes.writing),
                author: this.author(),
                blogPost: articles.map(article => ({
                    '@type': 'BlogPosting',
                    headline: article.pageTitle,
                    datePublished: article.published.iso,
                    url: this.url(this.routes.article(article.slug)),
                })),
            },
        });
    }

    /** An article, shared with its own social card. */
    article(article: Article): PageMetadata {
        const address = this.url(this.routes.article(article.slug));
        const image = this.url(this.routes.socialCard(article.slug));
        return this.page({
            title: this.titled(article.pageTitle),
            socialTitle: article.pageTitle,
            description: article.description,
            socialDescription: article.socialDescription,
            canonical: address,
            image,
            imageAlt: `${article.title}, an article by ${this.profile.name}`,
            type: 'article',
            publishedTime: article.published.iso,
            skipLabel: 'Skip to article',
            jsonLd: {
                '@context': PageMetadataFactory.SCHEMA,
                '@type': 'BlogPosting',
                headline: article.pageTitle,
                description: article.description,
                datePublished: article.published.iso,
                dateModified: article.published.iso,
                author: this.author(),
                image,
                url: address,
                mainEntityOfPage: address,
                keywords: article.keywords,
                inLanguage: 'en',
            },
        });
    }

    /** The website privacy notice; its structured data's dateModified is the notice's visible "Updated" date. */
    privacy(notice: PrivacyNotice): PageMetadata {
        return this.page({
            title: this.titled(notice.pageTitle),
            description: notice.description,
            socialDescription: notice.socialDescription,
            canonical: this.url(this.routes.privacy),
            skipLabel: 'Skip to privacy information',
            jsonLd: {
                '@context': PageMetadataFactory.SCHEMA,
                '@type': 'WebPage',
                name: notice.pageTitle,
                url: this.url(this.routes.privacy),
                dateModified: notice.updated.iso,
                author: this.author(),
            },
        });
    }

    /** The 404 page: never indexed, with no canonical address and no structured data. */
    notFound(copy: { readonly title: string; readonly description: string }): PageMetadata {
        return this.page({ title: this.titled(copy.title), description: copy.description, robots: 'noindex' });
    }

    /** "<page> — <name>". */
    private titled(page: string): string {
        return `${page} — ${this.profile.name}`;
    }

    /** Fills in the defaults every page shares. */
    private page(details: {
        readonly title: string;
        readonly description: string;
        readonly socialTitle?: string;
        readonly socialDescription?: string;
        readonly robots?: string;
        readonly canonical?: string;
        readonly image?: string;
        readonly imageAlt?: string;
        readonly type?: string;
        readonly publishedTime?: string;
        readonly skipLabel?: string;
        readonly jsonLd?: Readonly<Record<string, unknown>>;
    }): PageMetadata {
        const name = this.profile.name;
        return {
            title: details.title,
            description: details.description,
            robots: details.robots,
            author: name,
            canonical: details.canonical,
            siteName: name,
            socialTitle: details.socialTitle ?? details.title,
            socialDescription: details.socialDescription ?? details.description,
            type: details.type ?? 'website',
            image: details.image ?? this.socialImage,
            imageAlt: details.imageAlt ?? this.socialImageAlt,
            publishedTime: details.publishedTime,
            themeColors: { light: this.palette.light, dark: this.palette.dark },
            themeBootScript: this.themeBootScript,
            feedTitle: this.feedTitle,
            feedHref: this.routes.feed,
            skipLabel: details.skipLabel ?? 'Skip to content',
            // "<" is escaped so the data can never close its <script> element.
            jsonLd: details.jsonLd === undefined ? undefined : JSON.stringify(details.jsonLd).replace(/</g, '\\u003c'),
        };
    }

    /** Kunal as a schema.org Person, the author every page's structured data points at; between roles it names no employer. */
    private person(): Record<string, unknown> {
        const profile = this.profile;
        return {
            '@type': 'Person',
            '@id': this.url(`${this.routes.home}#person`),
            name: profile.name,
            url: this.url(this.routes.home),
            email: `mailto:${profile.email}`,
            jobTitle: profile.jobTitle,
            ...(profile.employer === null ? {} : { worksFor: { '@type': 'Organization', name: profile.employer } }),
            alumniOf: { '@type': 'CollegeOrUniversity', name: profile.almaMater },
            address: { '@type': 'PostalAddress', addressLocality: profile.locality, addressCountry: profile.countryCode },
            sameAs: [profile.github, profile.linkedIn],
            knowsAbout: profile.expertise,
        };
    }

    /** A reference to the homepage's Person. */
    private author(): Record<string, unknown> {
        return { '@type': 'Person', '@id': this.url(`${this.routes.home}#person`), name: this.profile.name, url: this.url(this.routes.home) };
    }

    private url(path: string): string {
        return `${this.origin}${path}`;
    }
}
