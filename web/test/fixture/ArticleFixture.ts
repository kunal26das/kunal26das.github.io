import { Article } from '../../src/domain/model/Article.ts';
import { ArticleSection } from '../../src/domain/model/ArticleSection.ts';
import { CalendarDate } from '../../src/domain/model/CalendarDate.ts';
import { Link } from '../../src/domain/model/Link.ts';
import type { ArticleRecord } from '../../src/adapters/content/schema/ArticleRecord.ts';

/** Valid articles and article records for tests; each test overrides only what it is about. */
export class ArticleFixture {
    static details(overrides: Record<string, unknown> = {}): ConstructorParameters<typeof Article>[0] {
        return {
            slug: 'sample-article',
            title: 'A sample',
            pageTitle: 'A sample: the full title',
            subtitle: 'What the sample shows',
            topic: 'Testing',
            published: CalendarDate.parse('2026-09-09'),
            readingMinutes: 4,
            summary: 'A summary of the sample.',
            description: 'A description of the sample for search results.',
            keywords: ['Testing', 'Samples'],
            sections: [new ArticleSection('first', 'The first section'), new ArticleSection('second', 'The second section')],
            project: new Link('Explore the sample', 'https://example.com/sample'),
            body: '<h2 id="first">The first section</h2><p>Text.</p><h2 id="second">The second section</h2>',
            ...overrides,
        } as ConstructorParameters<typeof Article>[0];
    }

    static article(overrides: Record<string, unknown> = {}): Article {
        return new Article(ArticleFixture.details(overrides));
    }

    static record(overrides: Partial<ArticleRecord> = {}): ArticleRecord {
        return {
            slug: 'sample-article',
            title: 'A sample',
            pageTitle: 'A sample: the full title',
            subtitle: 'What the sample shows',
            topic: 'Testing',
            published: '2026-09-09',
            readingTime: 4,
            summary: 'A summary of the sample.',
            description: 'A description of the sample for search results.',
            keywords: ['Testing'],
            toc: [['first', 'The first section']],
            project: { label: 'Explore the sample', href: 'https://example.com/sample' },
            ...overrides,
        };
    }

    /** Body files as import.meta.glob returns them: path to HTML. */
    static bodies(...slugs: string[]): Record<string, string> {
        return Object.fromEntries(slugs.map(slug => [`../adapters/content/article/${slug}.html`, `<h2 id="first">Body of ${slug}</h2>`]));
    }
}
