import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ReadingBinding } from '../../../src/presentation/dom/ReadingBinding.ts';
import { ReadingProgressViewModel } from '../../../src/presentation/viewmodel/ReadingProgressViewModel.ts';
import { TableOfContentsViewModel } from '../../../src/presentation/viewmodel/TableOfContentsViewModel.ts';
import { ControllableScrollMetricsSource } from '../../fixture/ControllableScrollMetricsSource.ts';
import { FakeDocument } from '../../fixture/FakeDocument.ts';
import { FakeElement } from '../../fixture/FakeElement.ts';

const sections = [{ id: 'section-1', label: 'One' }, { id: 'section-2', label: 'Two' }];

function setUp() {
    const document = new FakeDocument();
    const metrics = new ControllableScrollMetricsSource();
    const bar = new FakeElement('div', document);
    // Each section is linked twice: from the small-screen and the wide-screen contents.
    const links = ['#section-1', '#section-2', '#section-1', '#section-2'].map(hash => new FakeElement('a', document, { hash }));
    const progress = new ReadingProgressViewModel(metrics);
    const contents = new TableOfContentsViewModel(metrics, sections, false);
    const report = (top: number, ...headings: number[]): void => metrics.report({
        headerHeight: 64,
        viewportHeight: 900,
        column: { top, height: 3000 },
        headings: sections.map((section, index) => ({ id: section.id, top: headings[index] ?? 4000 })),
    });
    return { bar, links, progress, contents, metrics, report };
}

describe('ReadingBinding', () => {
    it('leaves the bar unstyled until the page is measured', () => {
        const { bar, links, progress, contents } = setUp();
        new ReadingBinding(bar as never, links as never).bind(progress, contents);
        assert.equal(bar.style['transform'], undefined);
    });

    it('scales the bar as the reader scrolls', () => {
        const { bar, links, progress, contents, report } = setUp();
        new ReadingBinding(bar as never, links as never).bind(progress, contents);
        progress.start();
        report(64);
        assert.equal(bar.style['transform'], 'scaleX(0)');
        report(-1018);
        assert.equal(bar.style['transform'], 'scaleX(0.5)');
    });

    it('marks every link to the section being read, and only those', () => {
        const { bar, links, progress, contents, report } = setUp();
        new ReadingBinding(bar as never, links as never).bind(progress, contents);
        contents.start();
        report(0, 100, 900);
        assert.deepEqual(links.map(link => link.getAttribute('aria-current')), ['location', null, 'location', null]);
        report(-900, -700, 120);
        assert.deepEqual(links.map(link => link.getAttribute('aria-current')), [null, 'location', null, 'location']);
        report(0, 500, 900);
        assert.deepEqual(links.map(link => link.getAttribute('aria-current')), [null, null, null, null]);
    });

    it('works with only a bar or only contents', () => {
        const { bar, links, progress, contents, report } = setUp();
        new ReadingBinding(null, links as never).bind(null, contents);
        new ReadingBinding(bar as never, []).bind(progress, null);
        progress.start();
        contents.start();
        report(-1018, 100);
        assert.equal(bar.style['transform'], 'scaleX(0.5)');
        assert.equal(links[0]?.getAttribute('aria-current'), 'location');
    });

    it('stops following the view models once unbound', () => {
        const { bar, links, progress, contents, report } = setUp();
        const unbind = new ReadingBinding(bar as never, links as never).bind(progress, contents);
        progress.start();
        contents.start();
        unbind();
        report(-1018, 100);
        assert.equal(bar.style['transform'], undefined);
        assert.equal(links[0]?.getAttribute('aria-current'), null);
    });
});
