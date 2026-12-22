import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ScrollMetrics } from '../../../src/application/model/ScrollMetrics.ts';
import { ReadingProgressViewModel } from '../../../src/presentation/viewmodel/ReadingProgressViewModel.ts';
import { ControllableScrollMetricsSource } from '../../fixture/ControllableScrollMetricsSource.ts';

const page = (top: number, height = 3000) => ({ headerHeight: 64, viewportHeight: 900, column: { top, height }, headings: [] });

describe('ReadingProgressViewModel', () => {
    it('has no style until measured, as the build renders it', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new ReadingProgressViewModel(metrics);
        assert.deepEqual(viewModel.state, { style: undefined });
        assert.equal(metrics.watched.length, 0);
    });

    it('scales the bar by how far the column has passed under the header', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new ReadingProgressViewModel(metrics);
        viewModel.start();
        assert.deepEqual(metrics.watched, [[]]);
        metrics.report(page(64));
        assert.deepEqual(viewModel.state.style, { transform: 'scaleX(0)' });
        // distance = 3000 - 900 + 64 = 2164; read = 64 - (-1018) = 1082
        metrics.report(page(-1018));
        assert.deepEqual(viewModel.state.style, { transform: 'scaleX(0.5)' });
    });

    it('stays between 0 and 1', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new ReadingProgressViewModel(metrics);
        viewModel.start();
        metrics.report(page(500));
        assert.equal(viewModel.state.style?.transform, 'scaleX(0)');
        metrics.report(page(-9000));
        assert.equal(viewModel.state.style?.transform, 'scaleX(1)');
    });

    it('never divides by less than one pixel for a column shorter than the window', () => {
        const short = new ScrollMetrics({ ...page(-10, 100), viewportHeight: 900 });
        assert.equal(ReadingProgressViewModel.progressOf(short), 1);
    });

    it('ignores a page without a reading column', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new ReadingProgressViewModel(metrics);
        viewModel.start();
        metrics.report({ headerHeight: 64, viewportHeight: 900, column: null, headings: [] });
        assert.equal(viewModel.state.style, undefined);
    });

    it('stops measuring once disposed', () => {
        const metrics = new ControllableScrollMetricsSource();
        const viewModel = new ReadingProgressViewModel(metrics);
        viewModel.start();
        viewModel.dispose();
        assert.equal(metrics.watcherCount, 0);
    });
});
