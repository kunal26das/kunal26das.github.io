import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Observable } from '../../../src/presentation/common/Observable.ts';

/** An observable whose protected methods a test can call. */
class Counter extends Observable<{ readonly count: number; readonly tags: readonly string[] }> {
    constructor() {
        super({ count: 0, tags: ['a'] });
    }

    replace(next: { readonly count: number; readonly tags: readonly string[] }): void {
        this.setState(next);
    }

    change(changes: Partial<{ readonly count: number; readonly tags: readonly string[] }>): void {
        this.update(changes);
    }
}

describe('Observable', () => {
    it('holds its initial state', () => {
        assert.deepEqual(new Counter().state, { count: 0, tags: ['a'] });
    });

    it('notifies every subscriber with the new state', () => {
        const counter = new Counter();
        const seen: number[] = [];
        counter.subscribe(state => seen.push(state.count));
        counter.subscribe(state => seen.push(state.count * 10));
        counter.replace({ count: 2, tags: [] });
        assert.deepEqual(seen, [2, 20]);
        assert.equal(counter.state.count, 2);
    });

    it('stops notifying a subscriber that unsubscribed', () => {
        const counter = new Counter();
        const seen: number[] = [];
        const unsubscribe = counter.subscribe(state => seen.push(state.count));
        counter.replace({ count: 1, tags: [] });
        unsubscribe();
        counter.replace({ count: 2, tags: [] });
        assert.deepEqual(seen, [1]);
    });

    it('does not notify when the state is replaced by itself', () => {
        const counter = new Counter();
        let calls = 0;
        counter.subscribe(() => calls++);
        counter.replace(counter.state);
        assert.equal(calls, 0);
    });

    it('updates only when a field changes', () => {
        const counter = new Counter();
        let calls = 0;
        counter.subscribe(() => calls++);
        counter.change({ count: 0 });
        assert.equal(calls, 0);
        counter.change({ count: 3 });
        assert.equal(calls, 1);
        assert.deepEqual(counter.state, { count: 3, tags: ['a'] });
    });

    it('updates when any one of several given fields changes, notifying once', () => {
        const counter = new Counter();
        const tags = counter.state.tags;
        const seen: number[] = [];
        counter.subscribe(state => seen.push(state.count));
        counter.change({ count: 0, tags });
        assert.deepEqual(seen, [], 'nothing changed');
        counter.change({ count: 4, tags });
        assert.deepEqual(seen, [4], 'one of the two fields changed');
        assert.equal(counter.state.tags, tags);
    });

    it('freezes the state deeply, so a view cannot change it', () => {
        const counter = new Counter();
        counter.replace({ count: 1, tags: ['x'] });
        assert.ok(Object.isFrozen(counter.state));
        assert.ok(Object.isFrozen(counter.state.tags));
        assert.throws(() => {
            (counter.state.tags as string[]).push('y');
        }, TypeError);
    });

    it('lets a subscriber unsubscribe while being notified', () => {
        const counter = new Counter();
        const seen: string[] = [];
        const first = counter.subscribe(() => {
            seen.push('first');
            first();
        });
        counter.subscribe(() => seen.push('second'));
        counter.replace({ count: 1, tags: [] });
        counter.replace({ count: 2, tags: [] });
        assert.deepEqual(seen, ['first', 'second', 'second']);
    });
});
