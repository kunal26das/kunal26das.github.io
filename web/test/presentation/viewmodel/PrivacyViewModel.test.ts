import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PrivacyViewModel } from '../../../src/presentation/viewmodel/PrivacyViewModel.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const privacy = (): PrivacyViewModel => new PrivacyViewModel({
    ...PresentationFixture.pageTools(),
    notice: PresentationFixture.privacyNotice(),
    dates: PresentationFixture.dates(),
});

describe('PrivacyViewModel', () => {
    it('lays out the notice like an article, back to the homepage', () => {
        const state = privacy().state;
        assert.deepEqual(state.progress, { name: 'ReadingProgress', props: undefined });
        assert.deepEqual(state.header, { name: 'SiteHeader', props: { page: 'privacy' } });
        assert.deepEqual(state.back, { label: 'Home', href: '/' });
        assert.equal(state.title, 'Privacy and storage');
        assert.equal(state.subtitle, 'What happens when you visit');
        assert.deepEqual(state.author, { label: 'Ada Example', href: '/' });
        assert.equal(state.body, '<h2 id="scope">Which pages this covers</h2><h2 id="storage">Browser preferences</h2>');
        assert.equal(state.next, undefined);
    });

    it('shows when it was updated, in full', () => {
        assert.deepEqual(privacy().state.updated, { iso: '2026-11-26', label: '26 November 2026' });
    });

    it('lists its sections in both contents lists and marks Privacy in the footer', () => {
        const state = privacy().state;
        assert.deepEqual(state.contents.props, { items: [{ id: 'scope', label: 'Which pages this covers' }, { id: 'storage', label: 'Browser preferences' }] });
        assert.equal((state.compactContents.props ?? {})['compact'], true);
        assert.deepEqual(state.footer.links.map(link => link.current), [undefined, undefined, undefined, 'page', undefined]);
    });

    it('describes the page as a WebPage modified on its update day', () => {
        const page = privacy().page;
        assert.deepEqual([page.path, page.file, page.styles], ['/privacy/', 'privacy/index.html', ['/assets/site.css']]);
        assert.equal(page.metadata.title, 'Portfolio privacy and storage — Ada Example');
        assert.equal(JSON.parse(page.metadata.jsonLd ?? '{}').dateModified, '2026-11-26');
    });
});
