import type { SectionVisibilitySource } from '../../src/application/port/SectionVisibilitySource.ts';

/** Section visibility a test reports by hand, recording what was observed and whether it was stopped. */
export class ControllableSectionVisibilitySource implements SectionVisibilitySource {
    readonly observed: (readonly string[])[] = [];
    private listener: ((visibleIds: ReadonlySet<string>) => void) | null = null;
    stopped = 0;

    observe(sectionIds: readonly string[], listener: (visibleIds: ReadonlySet<string>) => void): () => void {
        this.observed.push([...sectionIds]);
        this.listener = listener;
        return () => {
            this.stopped += 1;
            this.listener = null;
        };
    }

    /** Reports these sections as the ones in view. */
    show(...ids: string[]): void {
        this.listener?.(new Set(ids));
    }

    get isObserving(): boolean {
        return this.listener !== null;
    }
}
