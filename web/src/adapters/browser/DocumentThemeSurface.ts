import type { ThemeName } from '../../domain/model/ThemeName.ts';
import type { ThemeSurface } from '../../application/port/ThemeSurface.ts';

/**
 * Shows a theme on the document: sets <html data-theme> (which stylesheets and the canvas games
 * observe) and every theme-color meta tag, in the colour the palette gives the theme. Without a
 * document it does nothing.
 */
export class DocumentThemeSurface implements ThemeSurface {
    private readonly document: Pick<Document, 'documentElement' | 'querySelectorAll'> | null | undefined;
    private readonly palette: { themeColor(theme: ThemeName): string };

    /** The palette is the presentation's ThemePalette, which holds the stylesheet's colours. */
    constructor(document: Pick<Document, 'documentElement' | 'querySelectorAll'> | null | undefined, palette: { themeColor(theme: ThemeName): string }) {
        this.document = document;
        this.palette = palette;
    }

    apply(theme: ThemeName): void {
        try {
            const root = this.document?.documentElement;
            if (!this.document || !root) return;
            root.setAttribute('data-theme', theme.value);
            const color = this.palette.themeColor(theme);
            for (const meta of this.document.querySelectorAll('meta[name="theme-color"]')) {
                meta.setAttribute('content', color);
            }
        } catch {
            // A document that cannot be changed keeps the theme its stylesheet chose.
        }
    }
}
