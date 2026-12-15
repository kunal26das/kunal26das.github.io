import type { ClipboardWriter } from '../port/ClipboardWriter.ts';

/** Copies an address for the visitor and reports whether it reached the clipboard. */
export class CopyText {
    private readonly clipboard: ClipboardWriter;

    constructor(clipboard: ClipboardWriter) {
        this.clipboard = clipboard;
    }

    /** Resolves to true when copied and to false otherwise; it never rejects. */
    async execute(text: string): Promise<boolean> {
        try {
            return (await this.clipboard.write(text)) === true;
        } catch {
            return false;
        }
    }
}
