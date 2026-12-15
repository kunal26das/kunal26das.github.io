import { ThemeName } from '../../domain/model/ThemeName.ts';
import type { SystemThemeSource } from '../../application/port/SystemThemeSource.ts';

/** A system colour scheme that never changes, for build-time rendering and tests. Light unless told otherwise. */
export class FixedSystemThemeSource implements SystemThemeSource {
    private readonly theme: ThemeName;

    constructor(theme: ThemeName = ThemeName.LIGHT) {
        this.theme = theme;
    }

    current(): ThemeName {
        return this.theme;
    }

    /** The theme never changes, so the listener is never called. */
    subscribe(_listener: (theme: ThemeName) => void): () => void {
        return () => {};
    }
}
