import type { SectionVisibilitySource } from '../../application/port/SectionVisibilitySource.ts';

/**
 * Reports which sections are in view with an IntersectionObserver, using a root margin that narrows
 * the window to the band that counts as "being read". Without IntersectionObserver, or when it
 * throws, nothing is reported, so no section is marked.
 */
export class IntersectionSectionVisibilitySource implements SectionVisibilitySource {
    /** The homepage's band: 40 to 45 percent of the way down the window. */
    static readonly READING_BAND = '-40% 0px -55% 0px';

    private readonly browser: Partial<Pick<typeof globalThis, 'document' | 'IntersectionObserver'>>;
    private readonly rootMargin: string;

    /** Pass the window and the root margin that defines the band, such as READING_BAND. */
    constructor(browser: Partial<Pick<typeof globalThis, 'document' | 'IntersectionObserver'>>, rootMargin: string) {
        this.browser = browser;
        this.rootMargin = rootMargin;
    }

    observe(sectionIds: readonly string[], listener: (visibleIds: ReadonlySet<string>) => void): () => void {
        try {
            const Observer = this.browser.IntersectionObserver;
            const document = this.browser.document;
            if (typeof Observer !== 'function' || !document) return () => {};
            const sections = sectionIds.flatMap(id => {
                const section = document.getElementById(id);
                return section === null ? [] : [section];
            });
            const visible = new Set<string>();
            const observer = new Observer(entries => {
                for (const entry of entries) {
                    if (entry.isIntersecting) visible.add(entry.target.id);
                    else visible.delete(entry.target.id);
                }
                listener(new Set(visible));
            }, { rootMargin: this.rootMargin });
            for (const section of sections) observer.observe(section);
            return () => {
                try {
                    observer.disconnect();
                } catch {
                    // Nothing left to stop.
                }
            };
        } catch {
            return () => {};
        }
    }
}
