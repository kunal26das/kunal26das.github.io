import type { ScrollMetricsSource } from '../application/port/ScrollMetricsSource.ts';
import { ReadingProgressViewModel } from '../presentation/viewmodel/ReadingProgressViewModel.ts';
import { TableOfContentsViewModel } from '../presentation/viewmodel/TableOfContentsViewModel.ts';

/** Creates the reading tools' view models, the progress bar and the contents, on a scroll measurement source. */
export class ReadingViewModelFactory {
    private readonly metrics: ScrollMetricsSource;

    constructor(metrics: ScrollMetricsSource) {
        this.metrics = metrics;
    }

    readingProgress(): ReadingProgressViewModel {
        return new ReadingProgressViewModel(this.metrics);
    }

    tableOfContents(sections: readonly { readonly id: string; readonly label: string }[], compact: boolean): TableOfContentsViewModel {
        return new TableOfContentsViewModel(this.metrics, sections, compact);
    }
}
