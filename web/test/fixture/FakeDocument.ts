import { FakeEvent } from './FakeEvent.ts';
import type { FakeElement } from './FakeElement.ts';

/**
 * The parts of a document the DOM bindings use: document-wide listeners, heard while an event
 * travels down to its target (capturing) or as it bubbles back up, and the focused element.
 */
export class FakeDocument {
    activeElement: FakeElement | null = null;
    private readonly bubbling = new Map<string, Set<(event: unknown) => void>>();
    private readonly capturing = new Map<string, Set<(event: unknown) => void>>();

    addEventListener(type: string, listener: (event: unknown) => void, options?: boolean | { readonly capture?: boolean }): void {
        const listeners = this.phase(options);
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)?.add(listener);
    }

    removeEventListener(type: string, listener: (event: unknown) => void, options?: boolean | { readonly capture?: boolean }): void {
        this.phase(options).get(type)?.delete(listener);
    }

    /** Delivers an event to the document's bubbling listeners, as if it bubbled up from the target; returns the event. */
    dispatch(type: string, details: Record<string, unknown> | FakeEvent): FakeEvent {
        const event = details instanceof FakeEvent ? details : new FakeEvent(type, details);
        FakeDocument.deliver(this.bubbling.get(type), event);
        return event;
    }

    /** Delivers an event to the document's capturing listeners, as it travels down to its target. */
    capture(event: FakeEvent): void {
        FakeDocument.deliver(this.capturing.get(event.type), event);
    }

    /** The listeners for a type, capturing and bubbling together. */
    listenerCount(type: string): number {
        return (this.bubbling.get(type)?.size ?? 0) + (this.capturing.get(type)?.size ?? 0);
    }

    private phase(options: boolean | { readonly capture?: boolean } | undefined): Map<string, Set<(event: unknown) => void>> {
        const capture = typeof options === 'boolean' ? options : options?.capture === true;
        return capture ? this.capturing : this.bubbling;
    }

    /** Every listener on the document hears the event; stopping it keeps it from the next element on its way. */
    private static deliver(listeners: Set<(event: unknown) => void> | undefined, event: FakeEvent): void {
        for (const listener of [...(listeners ?? [])]) listener(event);
    }
}
