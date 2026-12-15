import type { ThemeName } from '../../domain/model/ThemeName.ts';

/** Where a theme is shown: the document's data-theme and the browser's theme colour. Implementations never throw. */
export interface ThemeSurface {
    apply(theme: ThemeName): void;
}
