import type { Clock } from '../../application/port/Clock.ts';

/**
 * A clock stopped at one moment, for build-time rendering and tests: it always tells the same
 * time, reports it once to each new listener and never ticks. Tests that need minutes to pass use
 * advance(), which moves the time on and reports it to the listeners still attached.
 */
export class FixedClock implements Clock {
    private time: number;
    private readonly listeners = new Set<(now: number) => void>();

    /** The moment the clock shows, in milliseconds since the Unix epoch (the epoch itself unless told otherwise). */
    constructor(time: number = 0) {
        if (!Number.isFinite(time)) throw new RangeError(`A clock's time must be a finite number of milliseconds, not ${time}.`);
        this.time = time;
    }

    now(): number {
        return this.time;
    }

    everyMinute(listener: (now: number) => void): () => void {
        this.listeners.add(listener);
        listener(this.time);
        return () => {
            this.listeners.delete(listener);
        };
    }

    /** Moves the time on by whole minutes and reports the new time to every attached listener. */
    advance(minutes: number): void {
        if (!Number.isInteger(minutes) || minutes < 0) throw new RangeError(`A clock moves on by whole minutes, not ${minutes}.`);
        this.time += minutes * 60_000;
        for (const listener of [...this.listeners]) listener(this.time);
    }

    /** How many listeners are attached, so a test can see that a view model stopped listening. */
    get listenerCount(): number {
        return this.listeners.size;
    }
}
