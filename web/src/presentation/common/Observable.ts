/**
 * Holds one piece of immutable state and tells its subscribers whenever it is replaced. Plain
 * objects and arrays are frozen, deeply, as they come in, so a view can never change what it was
 * given; replacing the state with an identical value notifies nobody.
 */
export class Observable<S> {
    private current: S;
    private readonly listeners = new Set<(state: S) => void>();

    constructor(initial: S) {
        this.current = Observable.frozen(initial);
    }

    /** The current state. */
    get state(): S {
        return this.current;
    }

    /** Calls the listener with the new state after every change; returns a function that unsubscribes. */
    subscribe(listener: (state: S) => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    /** Replaces the state and notifies subscribers, unless it is the same value. */
    protected setState(next: S): void {
        if (Object.is(next, this.current)) return;
        this.current = Observable.frozen(next);
        for (const listener of [...this.listeners]) listener(this.current);
    }

    /** Changes some fields of an object state; does nothing when every given field already has that value. */
    protected update(changes: Partial<S>): void {
        const current = this.current as Record<string, unknown>;
        const changed = Object.entries(changes).some(([key, value]) => !Object.is(current[key], value));
        if (changed) this.setState({ ...this.current, ...changes });
    }

    /** Freezes plain objects and arrays, and everything they hold, in place. */
    private static frozen<T>(value: T): T {
        if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
        const prototype = Object.getPrototypeOf(value);
        if (!Array.isArray(value) && prototype !== Object.prototype && prototype !== null) return value;
        Object.freeze(value);
        for (const item of Object.values(value)) Observable.frozen(item);
        return value;
    }
}
