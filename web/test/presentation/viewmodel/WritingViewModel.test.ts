import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WritingViewModel } from '../../../src/presentation/viewmodel/WritingViewModel.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const writing = (): WritingViewModel => new WritingViewModel({
    ...PresentationFixture.pageTools(),
    articles: PresentationFixture.listArticles(),
    copy: PresentationFixture.writingCopy(),
});

describe('WritingViewModel', () => {
    it('marks Writing as the current page in the header and footer', () => {
        const state = writing().state;
        assert.deepEqual(state.header, { name: 'SiteHeader', props: { page: 'writing' } });
        assert.deepEqual(state.footer.links.map(link => link.current), ['page', undefined, undefined, undefined, undefined]);
    });

    it('lists every article newest first, the newest leading, with dates and tiles as on the homepage', () => {
        assert.deepEqual(writing().state.articles, [
            {
                className: 'bento-tile rank-hero tone-sky-deep', slug: 'newer', titleId: 'newer-title', href: '/blog/newer/', title: 'Newer',
                date: { iso: '2026-09-09', label: '9 Sep 2026' }, topic: 'Kotlin', readingTime: '5 min read', summary: 'A summary of the sample.',
            },
            {
                className: 'bento-tile tone-sky-tint', slug: 'older', titleId: 'older-title', href: '/blog/older/', title: 'Older',
                date: { iso: '2026-07-20', label: 'July 2026' }, topic: 'Testing', readingTime: '4 min read', summary: 'A summary of the sample.',
            },
        ]);
    });

    it('takes its words from the page’s copy', () => {
        const state = writing().state;
        assert.deepEqual([state.title, state.intro, state.notes.title, state.notes.text], ['Writing', 'Deep dives.', 'About these articles', 'Snapshots.']);
        assert.deepEqual([state.feed.title, state.feed.intro], ['Follow by RSS', 'Add the feed.']);
        assert.deepEqual(state.feed.open, { label: 'Open the RSS feed', href: '/feed.xml' });
    });

    it('offers email for corrections and a button that copies the feed address', () => {
        const state = writing().state;
        assert.deepEqual(state.notes.correction, { before: 'Found an error? ', link: { label: 'Email me', href: 'mailto:ada@example.com' }, after: ' with the link.' });
        assert.deepEqual(state.feed.copy, {
            name: 'CopyButton',
            props: { label: 'Copy feed address', value: 'https://example.com/feed.xml', copied: 'Feed address copied.' },
        });
    });

    it('describes the page, its structured data listing the articles newest first', () => {
        const page = writing().page;
        assert.deepEqual([page.path, page.file, page.styles, page.bodyClass], ['/blog/', 'blog/index.html', ['/assets/site.css', '/assets/writing.css'], undefined]);
        assert.equal(page.metadata.title, 'Writing — Ada Example');
        assert.deepEqual(JSON.parse(page.metadata.jsonLd ?? '{}').blogPost.map((post: { url: string }) => post.url), [
            'https://example.com/blog/newer/',
            'https://example.com/blog/older/',
        ]);
    });
});
