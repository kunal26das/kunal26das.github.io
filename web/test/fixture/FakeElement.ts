import type { FakeDocument } from './FakeDocument.ts';
import { FakeEvent } from './FakeEvent.ts';

/**
 * An element with just enough of the DOM for the bindings: attributes, text, hidden, a style, a
 * link's hash, children found by tag name, listeners, focus, whether the layout gives it boxes,
 * presses and clicks that travel through the document's capturing listeners before reaching it,
 * focus moving on, and a <details> element's open state, whose toggle event, as in a browser, arrives later (when
 * the test calls deliverToggle()).
 */
export class FakeElement {
    readonly tagName: string;
    readonly ownerDocument: FakeDocument;
    readonly style: Record<string, string> = {};
    readonly children: FakeElement[] = [];
    parent: FakeElement | null = null;
    textContent = '';
    hidden = false;
    hash = '';
    id = '';
    /** Whether the layout gives the element boxes; display: none takes them away. */
    rendered = true;
    private openState = false;
    private pendingToggle = false;
    private readonly attributes = new Map<string, string>();
    private readonly listeners = new Map<string, Set<(event: unknown) => void>>();

    constructor(tagName: string, ownerDocument: FakeDocument, details: { hash?: string; id?: string; textContent?: string } = {}) {
        this.tagName = tagName.toUpperCase();
        this.ownerDocument = ownerDocument;
        this.hash = details.hash ?? '';
        this.id = details.id ?? '';
        this.textContent = details.textContent ?? '';
    }

    get open(): boolean {
        return this.openState;
    }

    set open(value: boolean) {
        if (value !== this.openState) this.pendingToggle = true;
        this.openState = value;
    }

    /** Delivers the toggle event a change of open state queued, if any. */
    deliverToggle(): void {
        if (!this.pendingToggle) return;
        this.pendingToggle = false;
        this.dispatch('toggle', { target: this });
    }

    append(...children: FakeElement[]): this {
        for (const child of children) {
            child.parent = this;
            this.children.push(child);
        }
        return this;
    }

    contains(node: unknown): boolean {
        for (let current = node as FakeElement | null; current; current = current.parent) {
            if (current === this) return true;
        }
        return false;
    }

    /** Finds descendants by tag name, the only kind of selector the bindings use on an element. */
    querySelectorAll(tag: string): FakeElement[] {
        return this.children.flatMap(child => [...(child.tagName === tag.toUpperCase() ? [child] : []), ...child.querySelectorAll(tag)]);
    }

    querySelector(tag: string): FakeElement | null {
        return this.querySelectorAll(tag)[0] ?? null;
    }

    setAttribute(name: string, value: string): void {
        this.attributes.set(name, value);
    }

    getAttribute(name: string): string | null {
        return this.attributes.get(name) ?? null;
    }

    removeAttribute(name: string): void {
        this.attributes.delete(name);
    }

    addEventListener(type: string, listener: (event: unknown) => void): void {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type)?.add(listener);
    }

    removeEventListener(type: string, listener: (event: unknown) => void): void {
        this.listeners.get(type)?.delete(listener);
    }

    dispatch(type: string, event: Record<string, unknown> = { target: this }): void {
        for (const listener of [...(this.listeners.get(type) ?? [])]) listener(event);
    }

    /** The element's boxes, as many as the layout gives it: none while it is not rendered. */
    getClientRects(): { readonly length: number } {
        return { length: this.rendered ? 1 : 0 };
    }

    /**
     * A click on this element, from a pointer unless the details say its click count (detail) is 0,
     * as the keyboard's is: the document's capturing listeners, then the element's own, then the
     * document's bubbling ones, unless a listener stops it on the way. Returns the event.
     */
    click(details: Record<string, unknown> = {}): FakeEvent {
        return this.travel(new FakeEvent('click', { detail: 1, ...details, target: this }));
    }

    /**
     * A press on this element, travelling as a click does: with the main mouse button or a finger,
     * unless the details give another button. Returns the event.
     */
    press(details: Record<string, unknown> = {}): FakeEvent {
        return this.travel(new FakeEvent('pointerdown', { isPrimary: true, button: 0, ...details, target: this }));
    }

    /** The press on this element ending, the finger lifting or the button coming up. Returns the event. */
    release(): FakeEvent {
        return this.travel(new FakeEvent('pointerup', { isPrimary: true, button: 0, target: this }));
    }

    /** The context menu a long press on this element opens. Returns the event. */
    contextMenu(): FakeEvent {
        return this.travel(new FakeEvent('contextmenu', { button: 0, target: this }));
    }

    /** A tap: a press on this element, its release and the click it ends in. */
    tap(): { readonly press: FakeEvent; readonly release: FakeEvent; readonly click: FakeEvent } {
        return { press: this.press(), release: this.release(), click: this.click() };
    }

    focus(): void {
        this.ownerDocument.activeElement = this;
    }

    /**
     * Focus moving from this element to another, or to nothing, as when the window loses it: the
     * focusout event bubbles from this element up through its ancestors, naming where focus went as
     * its relatedTarget. Returns the event.
     */
    moveFocus(to: FakeElement | null): FakeEvent {
        this.ownerDocument.activeElement = to;
        const event = new FakeEvent('focusout', { target: this, relatedTarget: to });
        for (let current: FakeElement | null = this; current !== null && !event.propagationStopped; current = current.parent) {
            current.dispatch('focusout', event);
        }
        return event;
    }

    listenerCount(type: string): number {
        return this.listeners.get(type)?.size ?? 0;
    }

    private travel(event: FakeEvent): FakeEvent {
        this.ownerDocument.capture(event);
        if (!event.propagationStopped) this.dispatch(event.type, event);
        if (!event.propagationStopped) this.ownerDocument.dispatch(event.type, event);
        return event;
    }
}
