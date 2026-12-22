import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TableOfContentsViewModel } from '../../../src/presentation/viewmodel/TableOfContentsViewModel.ts';
import { ControllableScrollMetricsSource } from '../../fixture/ControllableScrollMetricsSource.ts';

const sections = [
    { id: 'frames', label: 'Frames before animation' },
    { id: 'player', label: 'One player, many algorithms' },
    { id: 'testing', label: 'Test the intermediate story' },
];
const at = (...tops: number[]) => ({
    headerHeight: 64,
    viewportHeight: 900,
    column: { top: 0, height: 4000 },
    headings: sections.map((section, index) => ({ id: section.id, top: tops[index] ?? 5000 })),
});

describe('TableOfContentsViewModel', () => {
    it('lists the sections with in-page links and nothing marked, as the build renders it', () => {
        const viewModel = new TableOfContentsViewModel(new ControllableScrollMetricsSource(), sections, true);
        assert.equal(viewModel.state.compact, true);
        assert.deepEqual(viewModel.state.items[1], { id: 'player', label: 'One player, many algorithms', href: '#player', current: undefined });
        assert.equal(viewModel.state.currentHref, undefined);
    });

    it('watches the headings of its sections once started', () => {
        const metrics = new ControllableScrollMetricsSource();
        new TableOfContentsViewModel(metrics, sections, false).start();
        assert.deepEqual(metrics.watched, [['frames', 'player', 'testing']]);
    });

    it('marks the last section whose heading is within 100 pixels below the header', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        metrics.report(at(400, 1200, 2000));
        assert.equal(viewModel.state.currentHref, undefined);
        metrics.report(at(165, 900, 1700));
        assert.equal(viewModel.state.currentHref, undefined, 'a heading one pixel lower than header + 100 does not count');
        metrics.report(at(164, 900, 1700));
        assert.equal(viewModel.state.currentHref, '#frames', 'a heading exactly at header + 100 counts');
        metrics.report(at(-800, 150, 900));
        assert.equal(viewModel.state.currentHref, '#player');
        assert.deepEqual(viewModel.state.items.map(item => item.current), [undefined, 'location', undefined]);
    });

    it('marks the last section whose heading shows once the page is scrolled to its end, however short that section', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        metrics.report({ ...at(-900, -100, 420), pageRemaining: 2 });
        assert.equal(viewModel.state.currentHref, '#player', 'two pixels from the end still reads by the line');
        metrics.report({ ...at(-901, -101, 419), pageRemaining: 1 });
        assert.equal(viewModel.state.currentHref, '#testing', 'at the end, the short last section is the one being read');
        assert.deepEqual(viewModel.state.items.map(item => item.current), [undefined, undefined, 'location']);
        metrics.report({ ...at(-900, -100, 420), pageRemaining: 0.5 });
        assert.equal(viewModel.state.currentHref, '#testing', 'a fractional scroll position counts as the end');
    });

    it('marks at the end only a heading inside the window, and nothing before reading has begun', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        metrics.report({ ...at(-900, 120, 900), pageRemaining: 0 });
        assert.equal(viewModel.state.currentHref, '#player', 'a heading at the window’s bottom edge is not in view');
        metrics.report({ ...at(300, 600, 800), pageRemaining: 0 });
        assert.equal(viewModel.state.currentHref, undefined, 'a page that ends before its first heading reaches the line marks nothing');
    });

    it('unmarks every section when the reader scrolls back above the first', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        metrics.report(at(0, 50, 2000));
        metrics.report(at(600, 1200, 2000));
        assert.equal(viewModel.state.currentHref, undefined);
        assert.ok(viewModel.state.items.every(item => item.current === undefined));
    });

    it('notifies only when the marked section changes', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        let changes = 0;
        viewModel.subscribe(() => changes++);
        metrics.report(at(100, 900));
        metrics.report(at(90, 890));
        metrics.report(at(-500, 120));
        assert.equal(changes, 2);
    });

    it('stops measuring once disposed', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new TableOfContentsViewModel(metrics, sections, false);
        viewModel.start();
        viewModel.dispose();
        assert.equal(metrics.watcherCount, 0);
    });
});
