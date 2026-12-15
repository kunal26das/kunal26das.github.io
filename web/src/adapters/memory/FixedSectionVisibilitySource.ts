import type { SectionVisibilitySource } from '../../application/port/SectionVisibilitySource.ts';

/**
 * Sections whose visibility never changes, for build-time rendering and tests. Without visible ids it
 * behaves like a browser that cannot tell (it never reports); with them, observing reports once
 * which of the requested sections are among them.
 */
export class FixedSectionVisibilitySource implements SectionVisibilitySource {
    private readonly visible: ReadonlySet<string> | null;

    constructor(visibleIds: readonly string[] | null = null) {
        this.visible = visibleIds === null ? null : new Set(visibleIds);
    }

    observe(sectionIds: readonly string[], listener: (visibleIds: ReadonlySet<string>) => void): () => void {
        const visible = this.visible;
        if (visible !== null) listener(new Set(sectionIds.filter(id => visible.has(id))));
        return () => {};
    }
}
