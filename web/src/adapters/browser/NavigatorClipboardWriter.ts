import type { ClipboardWriter } from '../../application/port/ClipboardWriter.ts';

/** Copies text with navigator.clipboard.writeText, reporting false when the API is missing or refuses. */
export class NavigatorClipboardWriter implements ClipboardWriter {
    private readonly navigator: Partial<Pick<Navigator, 'clipboard'>> | null | undefined;

    constructor(navigator: Partial<Pick<Navigator, 'clipboard'>> | null | undefined) {
        this.navigator = navigator;
    }

    async write(text: string): Promise<boolean> {
        try {
            const clipboard = this.navigator?.clipboard;
            if (!clipboard || typeof clipboard.writeText !== 'function') return false;
            await clipboard.writeText(text);
            return true;
        } catch {
            return false;
        }
    }
}
