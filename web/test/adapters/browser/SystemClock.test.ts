import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SystemClock } from '../../../src/adapters/browser/SystemClock.ts';

/** A window whose clock and timers a test runs by hand. */
class FakeTimers {
    time = 0;
    private nextId = 1;
    readonly timers = new Map<number, { readonly at: number; readonly callback: () => void }>();
    readonly Date = { now: (): number => this.time };

    setTimeout(callback: () => void, delay: number): number {
        const id = this.nextId++;
        this.timers.set(id, { at: this.time + delay, callback });
        return id;
    }

    clearTimeout(id: number): void {
        this.timers.delete(id);
    }

    /** Moves the time on, running each timer that falls due, late by the given delay. */
    runUntil(time: number, lateness = 0): void {
        for (;;) {
            const due = [...this.timers].filter(([, timer]) => timer.at <= time).sort(([, a], [, b]) => a.at - b.at)[0];
            if (due === undefined) break;
            this.timers.delete(due[0]);
            this.time = due[1].at + lateness;
            due[1].callback();
        }
        this.time = Math.max(this.time, time);
    }
}

describe('SystemClock', () => {
    it('tells the window’s time', () => {
        const window = new FakeTimers();
        window.time = 1_795_000_123_456;
        assert.equal(new SystemClock(window as unknown as ConstructorParameters<typeof SystemClock>[0]).now(), 1_795_000_123_456);
    });

    it('reports the time at once, then at the start of each minute, aiming every timer at the next boundary', () => {
        const window = new FakeTimers();
        window.time = 12 * 60_000 + 34_500;
        const heard: number[] = [];
        new SystemClock(window as unknown as ConstructorParameters<typeof SystemClock>[0]).everyMinute(now => heard.push(now));
        assert.deepEqual(heard, [12 * 60_000 + 34_500]);
        assert.deepEqual([...window.timers.values()].map(timer => timer.at), [13 * 60_000], 'the first timer is due at the next minute, not a minute later');
        window.runUntil(15 * 60_000, 700);
        assert.deepEqual(heard.slice(1), [13 * 60_000 + 700, 14 * 60_000 + 700, 15 * 60_000 + 700], 'a late timer does not push the next one later');
    });

    it('stops reporting once stopped, clearing its timer', () => {
        const window = new FakeTimers();
        const heard: number[] = [];
        const stop = new SystemClock(window as unknown as ConstructorParameters<typeof SystemClock>[0]).everyMinute(now => heard.push(now));
        stop();
        assert.equal(window.timers.size, 0);
        window.runUntil(5 * 60_000);
        assert.equal(heard.length, 1);
    });

    it('reports the time once, without throwing, where timers are missing or refuse', () => {
        const heard: number[] = [];
        const bare = { Date: { now: () => 42 } };
        const stop = new SystemClock(bare).everyMinute(now => heard.push(now));
        stop();
        const refusing = { Date: { now: () => 42 }, setTimeout: () => { throw new Error('blocked'); }, clearTimeout: () => { throw new Error('blocked'); } };
        const stopRefusing = new SystemClock(refusing as unknown as ConstructorParameters<typeof SystemClock>[0]).everyMinute(now => heard.push(now));
        stopRefusing();
        assert.deepEqual(heard, [42, 42]);
    });
});
