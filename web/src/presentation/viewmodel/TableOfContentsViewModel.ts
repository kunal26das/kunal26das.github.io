import type { ScrollMetricsSource } from '../../application/port/ScrollMetricsSource.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { TableOfContentsState } from './state/TableOfContentsState.ts';

/**
 * A page's contents list. Once started it marks the section being read: the last of its sections
 * whose heading has scrolled to within 100 pixels below the sticky header. Before that, and when
 * no heading has got that far, nothing is marked. A final section can be too short for its heading
 * ever to scroll that far, so once the page is scrolled to its end, the last section whose heading
 * shows in the window is the one marked.
 */
export class TableOfContentsViewModel extends ViewModel<TableOfContentsState> {
    /** How far below the sticky header a heading may be and still count as the one being read. */
    static readonly READING_OFFSET = 100;
    /** How close to its end, in pixels, a page counts as scrolled to the end: scroll positions can be fractional. */
    static readonly END_SLACK = 1;

    private readonly metrics: ScrollMetricsSource;
    private readonly sectionIds: readonly string[];
    private currentId: string | null = null;

    /** Sections in page order, each with its heading's id and the label the list shows. */
    constructor(metrics: ScrollMetricsSource, sections: readonly { readonly id: string; readonly label: string }[], compact: boolean) {
        super({
            compact,
            items: sections.map(section => ({ id: section.id, label: section.label, href: `#${section.id}`, current: undefined })),
            currentHref: undefined,
        });
        this.metrics = metrics;
        this.sectionIds = sections.map(section => section.id);
    }

    protected override onStart(): void {
        this.addCleanup(this.metrics.watch(this.sectionIds, metrics => {
            const offset = metrics.headerHeight + TableOfContentsViewModel.READING_OFFSET;
            let current: string | null = null;
            for (const heading of metrics.headings) {
                if (heading.top <= offset) current = heading.id;
            }
            const atEnd = metrics.pageRemaining !== null && metrics.pageRemaining <= TableOfContentsViewModel.END_SLACK;
            if (atEnd && current !== null) {
                for (const heading of metrics.headings) {
                    if (heading.top < metrics.viewportHeight) current = heading.id;
                }
            }
            if (current === this.currentId) return;
            this.currentId = current;
            this.setState({
                ...this.state,
                items: this.state.items.map(item => ({ ...item, current: item.id === current ? 'location' : undefined })),
                currentHref: current === null ? undefined : `#${current}`,
            });
        }));
    }
}
