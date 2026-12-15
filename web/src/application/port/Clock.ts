/** Tells the time, as milliseconds since the Unix epoch, and when each minute starts. Implementations never throw. */
export interface Clock {
    /** The current time. */
    now(): number;
    /**
     * Calls the listener with the current time now, then at the start of every following minute,
     * until the returned function is called.
     */
    everyMinute(listener: (now: number) => void): () => void;
}
