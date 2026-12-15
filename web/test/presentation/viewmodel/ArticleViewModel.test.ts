import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ArticleViewModel } from '../../../src/presentation/viewmodel/ArticleViewModel.ts';
import { ArticleViewModelFactory } from '../../../src/presentation/viewmodel/ArticleViewModelFactory.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const article = (slug: string): ArticleViewModel => new ArticleViewModel({
    ...PresentationFixture.pageTools(),
    findArticle: PresentationFixture.findArticle(),
    slug,
});

describe('ArticleViewModel', () => {
    it('lays out the article with its reading tools and the header marking Writing', () => {
        const state = article('newer').state;
        assert.deepEqual(state.progress, { name: 'ReadingProgress', props: undefined });
        assert.deepEqual(state.header, { name: 'SiteHeader', props: { page: 'writing' } });
        assert.deepEqual(state.back, { label: 'All writing', href: '/blog/' });
        assert.equal(state.title, 'Newer');
        assert.equal(state.subtitle, 'What the sample shows');
        assert.deepEqual(state.author, { label: 'Ada Example', href: '/' });
        assert.equal(state.body, '<h2 id="first">Body of newer</h2>');
        assert.deepEqual(state.footer.links.map(link => link.current), ['page', undefined, undefined, undefined, undefined]);
    });

    it('states the date in full, the reading time and the topic', () => {
        const state = article('newer').state;
        assert.deepEqual(state.published, { iso: '2026-09-09', label: '9 September 2026' });
        assert.equal(state.readingTime, '5 min read');
        assert.equal(state.topic, 'Kotlin');
        assert.deepEqual(article('older').state.published, { iso: '2026-07-20', label: 'July 2026' });
    });

    it('offers a button that copies the article’s address', () => {
        assert.deepEqual(article('newer').state.copyLink, {
            name: 'CopyButton',
            props: { label: 'Copy article link', value: 'https://example.com/blog/newer/', copied: 'Article link copied.' },
        });
    });

    it('lists its sections in both contents lists', () => {
        const state = article('newer').state;
        assert.deepEqual(state.compactContents.props, { items: [{ id: 'first', label: 'The first section' }], compact: true });
        assert.deepEqual(state.contents.props, { items: [{ id: 'first', label: 'The first section' }] });
    });

    it('ends with the writing index and the project the article explores', () => {
        assert.deepEqual(article('newer').state.next, [
            { label: 'All writing', href: '/blog/' },
            { label: 'Explore the sample', href: 'https://example.com/sample' },
        ]);
    });

    it('describes the page at /blog/<slug>/ with its own social card', () => {
        const page = article('newer').page;
        assert.deepEqual([page.path, page.file, page.styles, page.bodyClass], ['/blog/newer/', 'blog/newer/index.html', ['/assets/site.css'], undefined]);
        assert.equal(page.metadata.image, 'https://example.com/assets/images/social/newer.png');
        assert.equal(page.metadata.canonical, 'https://example.com/blog/newer/');
    });

    it('stops the build for a slug no article has', () => {
        assert.throws(() => article('missing'), /missing/);
    });
});

describe('ArticleViewModelFactory', () => {
    it('makes one article page for every article, newest first', () => {
        const pages = new ArticleViewModelFactory({
            ...PresentationFixture.pageTools(),
            listArticles: PresentationFixture.listArticles(),
            findArticle: PresentationFixture.findArticle(),
        }).all();
        assert.deepEqual(pages.map(page => page.page.path), ['/blog/newer/', '/blog/older/']);
        assert.ok(pages.every(page => page instanceof ArticleViewModel));
    });
});
