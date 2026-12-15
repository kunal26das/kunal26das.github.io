import { Observable } from './Observable.ts';

/**
 * The base of every view model: observable state plus a lifecycle. start() begins whatever the
 * view model listens to (the system theme, scrolling, visible sections) and dispose() stops it
 * again; both are safe to call more than once, and a disposed view model can be started again.
 * A view model that has not started keeps its initial state, which is what the build renders, so
 * the browser's first render of an island matches the HTML it hydrates.
 */
export abstract class ViewModel<S> extends Observable<S> {
    private readonly cleanups: (() => void)[] = [];
    private running = false;

    start(): void {
        if (this.running) return;
        this.running = true;
        this.onStart();
    }

    dispose(): void {
        if (!this.running) return;
        this.running = false;
        for (const cleanup of this.cleanups.splice(0).reverse()) cleanup();
    }

    /** Begins listening; subclasses register what to stop with addCleanup(). */
    protected onStart(): void {}

    /** Registers a function that dispose() calls, such as the one a subscription returns. */
    protected addCleanup(cleanup: () => void): void {
        this.cleanups.push(cleanup);
    }
}
