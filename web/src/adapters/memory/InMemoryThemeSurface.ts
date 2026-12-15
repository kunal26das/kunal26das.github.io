import type { ThemeName } from '../../domain/model/ThemeName.ts';
import type { ThemeSurface } from '../../application/port/ThemeSurface.ts';

/** A theme surface that only remembers what it was asked to show, for build-time rendering and tests. */
export class InMemoryThemeSurface implements ThemeSurface {
    private shown: ThemeName | null = null;
    private count = 0;

    apply(theme: ThemeName): void {
        this.shown = theme;
        this.count += 1;
    }

    /** The theme applied last, or null before any. */
    get theme(): ThemeName | null {
        return this.shown;
    }

    /** How many times a theme has been applied. */
    get applications(): number {
        return this.count;
    }
}
