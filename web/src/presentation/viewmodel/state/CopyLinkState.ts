/** A button that copies a fixed address, hidden until it can work, and the status it reports. */
export interface CopyLinkState {
    readonly label: string;
    readonly hidden: boolean;
    /** True while a copy is in progress. */
    readonly busy: boolean;
    /** What happened, for a polite live region; empty until the first copy. */
    readonly status: string;
}
