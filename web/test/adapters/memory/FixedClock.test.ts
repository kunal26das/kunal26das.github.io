import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedClock } from '../../../src/adapters/memory/FixedClock.ts';

describe('FixedClock', () => {
    it('tells one time, the epoch unless given another', () => {
        assert.equal(new FixedClock().now(), 0);
        assert.equal(new FixedClock(1_795_000_000_000).now(), 1_795_000_000_000);
        assert.throws(() => new FixedClock(Number.NaN), RangeError);
    });

    it('reports the time to a new listener at once, then only when a test moves it on', () => {
        const clock = new FixedClock(60_000);
        const heard: number[] = [];
        const stop = clock.everyMinute(now => heard.push(now));
        assert.deepEqual(heard, [60_000]);
        clock.advance(2);
        assert.deepEqual(heard, [60_000, 180_000]);
        assert.equal(clock.now(), 180_000);
        stop();
        clock.advance(1);
        assert.deepEqual(heard, [60_000, 180_000], 'a stopped listener hears nothing more');
        assert.equal(clock.listenerCount, 0);
    });

    it('moves on only by whole minutes', () => {
        assert.throws(() => new FixedClock().advance(0.5), RangeError);
        assert.throws(() => new FixedClock().advance(-1), RangeError);
    });
});
