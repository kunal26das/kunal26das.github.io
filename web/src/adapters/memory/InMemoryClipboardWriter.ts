import type { ClipboardWriter } from '../../application/port/ClipboardWriter.ts';

/**
 * A clipboard in memory, for build-time rendering and tests. One created as not writable behaves
 * like a browser that refuses clipboard access: every write resolves to false and nothing is kept.
 */
export class InMemoryClipboardWriter implements ClipboardWriter {
    private readonly writable: boolean;
    private copied: string | null = null;

    constructor(writable: boolean = true) {
        this.writable = writable;
    }

    async write(text: string): Promise<boolean> {
        if (!this.writable) return false;
        this.copied = text;
        return true;
    }

    /** The text written last, or null before any. */
    get text(): string | null {
        return this.copied;
    }
}
