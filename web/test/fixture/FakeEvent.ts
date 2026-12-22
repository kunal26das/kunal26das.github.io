/**
 * An event as the DOM bindings see it: its type and details (target, key, button, click count and
 * so on), and whether a listener cancelled its default action or stopped it spreading further.
 */
export class FakeEvent {
    [detail: string]: unknown;
    readonly type: string;
    defaultPrevented = false;
    propagationStopped = false;

    constructor(type: string, details: Record<string, unknown> = {}) {
        Object.assign(this, details);
        this.type = type;
    }

    preventDefault(): void {
        this.defaultPrevented = true;
    }

    stopPropagation(): void {
        this.propagationStopped = true;
    }
}
