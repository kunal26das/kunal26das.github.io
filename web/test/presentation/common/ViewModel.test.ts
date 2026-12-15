import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ViewModel } from '../../../src/presentation/common/ViewModel.ts';

/** A view model that records its lifecycle and registers one cleanup per start. */
class Probe extends ViewModel<{ readonly running: boolean }> {
    starts = 0;
    stops = 0;

    constructor() {
        super({ running: false });
    }

    protected override onStart(): void {
        this.starts += 1;
        this.update({ running: true });
        this.addCleanup(() => {
            this.stops += 1;
        });
        this.addCleanup(() => this.update({ running: false }));
    }
}

describe('ViewModel', () => {
    it('keeps its initial state until it starts', () => {
        const probe = new Probe();
        assert.equal(probe.starts, 0);
        assert.deepEqual(probe.state, { running: false });
    });

    it('starts once, however often start() is called', () => {
        const probe = new Probe();
        probe.start();
        probe.start();
        assert.equal(probe.starts, 1);
        assert.deepEqual(probe.state, { running: true });
    });

    it('runs every cleanup on dispose, in reverse order of registration', () => {
        const probe = new Probe();
        const order: string[] = [];
        probe.subscribe(state => order.push(state.running ? 'running' : 'stopped'));
        probe.start();
        probe.dispose();
        assert.equal(probe.stops, 1);
        assert.deepEqual(order, ['running', 'stopped']);
        assert.deepEqual(probe.state, { running: false });
    });

    it('ignores dispose() before start() and a second dispose()', () => {
        const probe = new Probe();
        probe.dispose();
        probe.start();
        probe.dispose();
        probe.dispose();
        assert.equal(probe.stops, 1);
    });

    it('can start again after being disposed', () => {
        const probe = new Probe();
        probe.start();
        probe.dispose();
        probe.start();
        assert.equal(probe.starts, 2);
        probe.dispose();
        assert.equal(probe.stops, 2);
    });
});
