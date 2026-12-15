import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedScrollMetricsSource } from '../../../src/adapters/memory/FixedScrollMetricsSource.ts';
import { ScrollMetrics } from '../../../src/application/model/ScrollMetrics.ts';

const metrics = new ScrollMetrics({
    headerHeight: 64,
    viewportHeight: 900,
    column: { top: 100, height: 2000 },
    headings: [{ id: 'frames', top: 300 }, { id: 'player', top: 900 }],
    pageRemaining: 1100,
});

describe('FixedScrollMetricsSource', () => {
    it('never reports without metrics, like a page that cannot be measured', () => {
        let calls = 0;
        new FixedScrollMetricsSource().watch(['frames'], () => calls++);
        assert.equal(calls, 0);
    });

    it('reports its metrics once, with only the requested headings in the requested order', () => {
        const seen: ScrollMetrics[] = [];
        const stop = new FixedScrollMetricsSource(metrics).watch(['player', 'missing', 'frames'], measured => seen.push(measured));
        stop();
        assert.equal(seen.length, 1);
        assert.deepEqual(seen[0]?.headings, [{ id: 'player', top: 900 }, { id: 'frames', top: 300 }]);
        assert.deepEqual(seen[0]?.column, { top: 100, height: 2000 });
        assert.equal(seen[0]?.headerHeight, 64);
        assert.equal(seen[0]?.pageRemaining, 1100);
    });
});
