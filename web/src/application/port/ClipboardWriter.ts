/** Puts text on the visitor's clipboard. */
export interface ClipboardWriter {
    /** Resolves to true once the text is copied, or to false (never rejecting) when the clipboard is unavailable or refuses. */
    write(text: string): Promise<boolean>;
}
