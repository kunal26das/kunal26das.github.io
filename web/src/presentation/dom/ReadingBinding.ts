import type { ReadingProgressViewModel } from '../viewmodel/ReadingProgressViewModel.ts';
import type { TableOfContentsViewModel } from '../viewmodel/TableOfContentsViewModel.ts';
import type { ReadingProgressState } from '../viewmodel/state/ReadingProgressState.ts';
import type { TableOfContentsState } from '../viewmodel/state/TableOfContentsState.ts';

/**
 * Binds a static page's reading tools to their view models: the progress bar (marked
 * data-reading-progress) follows the reading progress, and the links of its contents lists (in
 * .toc and .toc-mobile) mark the section being read as the current location.
 */
export class ReadingBinding {
    private readonly progressBar: HTMLElement | null;
    private readonly contentLinks: readonly HTMLAnchorElement[];

    /** Either part may be missing: a page without a bar, or without contents. */
    constructor(progressBar: HTMLElement | null, contentLinks: readonly HTMLAnchorElement[]) {
        this.progressBar = progressBar;
        this.contentLinks = contentLinks;
    }

    /** Keeps the bar and the links in step with the view models; returns a function that unbinds. */
    bind(progress: ReadingProgressViewModel | null, contents: TableOfContentsViewModel | null): () => void {
        const stops: (() => void)[] = [];
        const bar = this.progressBar;
        if (bar !== null && progress !== null) {
            const render = (state: ReadingProgressState): void => {
                if (state.style !== undefined) bar.style.transform = state.style.transform;
            };
            render(progress.state);
            stops.push(progress.subscribe(render));
        }
        if (this.contentLinks.length > 0 && contents !== null) {
            const render = (state: TableOfContentsState): void => {
                for (const link of this.contentLinks) {
                    if (state.currentHref !== undefined && link.hash === state.currentHref) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                }
            };
            render(contents.state);
            stops.push(contents.subscribe(render));
        }
        return () => {
            for (const stop of stops) stop();
        };
    }
}
