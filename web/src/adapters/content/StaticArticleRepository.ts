import { Article } from '../../domain/model/Article.ts';
import { ArticleSection } from '../../domain/model/ArticleSection.ts';
import { CalendarDate } from '../../domain/model/CalendarDate.ts';
import { Link } from '../../domain/model/Link.ts';
import type { ArticleRepository } from '../../domain/repository/ArticleRepository.ts';
import type { ArticleRecord } from './schema/ArticleRecord.ts';

/**
 * Serves the articles from their records and HTML body files. Bodies are given as a map from file
 * path to HTML (what the build's import.meta.glob of article/*.html returns), and each must be
 * named <slug>.html after exactly one record. Mapping happens when the repository is created, so
 * a missing or stray body, a repeated slug or an invalid record stops the build.
 */
export class StaticArticleRepository implements ArticleRepository {
    private static readonly BODY_FILE = /(?:^|\/)([^/]+)\.html$/;

    private readonly articles: readonly Article[];

    constructor(records: readonly ArticleRecord[], bodyFiles: Readonly<Record<string, string>>) {
        const bodies = this.bodiesBySlug(bodyFiles);
        const slugs = new Set<string>();
        this.articles = Object.freeze(records.map((record, index) => {
            if (slugs.has(record.slug)) throw new RangeError(`Article record ${index + 1} repeats the slug "${record.slug}".`);
            slugs.add(record.slug);
            const body = bodies.get(record.slug);
            if (body === undefined) throw new RangeError(`Article "${record.slug}" has no body file named ${record.slug}.html.`);
            try {
                return this.article(record, body);
            } catch (error) {
                const reason = error instanceof Error ? error.message : String(error);
                throw new RangeError(`Article record ${index + 1} ("${record.slug}"): ${reason}`, { cause: error });
            }
        }));
        const strays = [...bodies.keys()].filter(slug => !slugs.has(slug));
        if (strays.length > 0) {
            throw new RangeError(`Article body files without a record: ${strays.map(slug => `${slug}.html`).join(', ')}.`);
        }
    }

    all(): readonly Article[] {
        return this.articles;
    }

    findBySlug(slug: string): Article | null {
        return this.articles.find(article => article.slug === slug) ?? null;
    }

    private article(record: ArticleRecord, body: string): Article {
        return new Article({
            slug: record.slug,
            title: record.title,
            pageTitle: record.pageTitle,
            subtitle: record.subtitle,
            topic: record.topic,
            published: CalendarDate.parse(record.published),
            datePrecision: record.datePrecision ?? 'day',
            readingMinutes: record.readingTime,
            summary: record.summary,
            description: record.description,
            socialDescription: record.socialDescription ?? null,
            keywords: record.keywords,
            sections: record.toc.map(([id, label]) => new ArticleSection(id, label)),
            project: new Link(record.project.label, record.project.href),
            body,
        });
    }

    private bodiesBySlug(bodyFiles: Readonly<Record<string, string>>): Map<string, string> {
        const bodies = new Map<string, string>();
        for (const [path, html] of Object.entries(bodyFiles)) {
            const slug = StaticArticleRepository.BODY_FILE.exec(path)?.[1];
            if (slug === undefined) throw new RangeError(`Article body "${path}" is not an .html file.`);
            if (bodies.has(slug)) throw new RangeError(`Two article body files are named ${slug}.html.`);
            bodies.set(slug, html);
        }
        return bodies;
    }
}
