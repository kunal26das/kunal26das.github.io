import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ScrollMetrics } from '../../../src/application/model/ScrollMetrics.ts';

describe('ScrollMetrics', () => {
    it('holds one measurement of a reading page', () => {
        const headings = [{ id: 'frames', top: -320.5 }, { id: 'player', top: 140 }];
        const metrics = new ScrollMetrics({ headerHeight: 64, viewportHeight: 900, column: { top: -200, height: 4200 }, headings });
        headings.push({ id: 'later', top: 0 });
        assert.equal(metrics.headerHeight, 64);
        assert.equal(metrics.viewportHeight, 900);
        assert.deepEqual(metrics.column, { top: -200, height: 4200 });
        assert.deepEqual(metrics.headings, [{ id: 'frames', top: -320.5 }, { id: 'player', top: 140 }]);
        assert.ok(Object.isFrozen(metrics) && Object.isFrozen(metrics.column) && Object.isFrozen(metrics.headings));
        assert.ok(Object.isFrozen(metrics.headings[0]));
    });

    it('allows a page without a reading column, a header or headings', () => {
        const metrics = new ScrollMetrics({ headerHeight: 0, viewportHeight: 0, column: null, headings: [] });
        assert.equal(metrics.column, null);
        assert.deepEqual(metrics.headings, []);
        assert.equal(metrics.pageRemaining, null, 'how far the page can still scroll is unknown unless measured');
    });

    it('holds how far the page can still scroll down, 0 at its end', () => {
        const page = { headerHeight: 64, viewportHeight: 900, column: null, headings: [] };
        assert.equal(new ScrollMetrics({ ...page, pageRemaining: 0 }).pageRemaining, 0);
        assert.equal(new ScrollMetrics({ ...page, pageRemaining: 412.5 }).pageRemaining, 412.5);
        assert.equal(new ScrollMetrics({ ...page, pageRemaining: null }).pageRemaining, null);
    });

    it('rejects measurements a browser cannot produce', () => {
        const valid = { headerHeight: 64, viewportHeight: 900, column: { top: 10, height: 100 }, headings: [] };
        assert.throws(() => new ScrollMetrics({ ...valid, headerHeight: -1 }), { message: /Header height must be a finite number of at least 0/ });
        assert.throws(() => new ScrollMetrics({ ...valid, viewportHeight: Number.NaN }), RangeError);
        assert.throws(() => new ScrollMetrics({ ...valid, column: { top: Number.POSITIVE_INFINITY, height: 1 } }), /Reading column top/);
        assert.throws(() => new ScrollMetrics({ ...valid, column: { top: 0, height: -5 } }), /Reading column height/);
        assert.throws(() => new ScrollMetrics({ ...valid, headings: [{ id: '', top: 0 }] }), /Heading id/);
        assert.throws(() => new ScrollMetrics({ ...valid, headings: [{ id: 'x', top: Number.NaN }] }), /Heading "x" top/);
        assert.throws(() => new ScrollMetrics({ ...valid, pageRemaining: -1 }), /Page remaining/);
        assert.throws(() => new ScrollMetrics({ ...valid, pageRemaining: Number.NaN }), /Page remaining/);
    });
});
