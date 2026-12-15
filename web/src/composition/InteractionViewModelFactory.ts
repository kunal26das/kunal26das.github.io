import { CopyText } from '../application/usecase/CopyText.ts';
import { FigureFit } from '../presentation/common/FigureFit.ts';
import { LocalTimeFormatter } from '../presentation/common/LocalTimeFormatter.ts';
import type { SiteRoutes } from '../presentation/common/SiteRoutes.ts';
import { CopyLinkViewModel } from '../presentation/viewmodel/CopyLinkViewModel.ts';
import { LocalTimeViewModel } from '../presentation/viewmodel/LocalTimeViewModel.ts';
import { MenuViewModel } from '../presentation/viewmodel/MenuViewModel.ts';
import { NavigationViewModel } from '../presentation/viewmodel/NavigationViewModel.ts';
import type { ReadingProgressViewModel } from '../presentation/viewmodel/ReadingProgressViewModel.ts';
import type { TableOfContentsViewModel } from '../presentation/viewmodel/TableOfContentsViewModel.ts';
import type { ThemeToggleViewModel } from '../presentation/viewmodel/ThemeToggleViewModel.ts';
import type { BrandCopy } from '../presentation/viewmodel/copy/BrandCopy.ts';
import type { CopyButtonInput } from '../presentation/viewmodel/state/CopyButtonInput.ts';
import type { LocalTimeInput } from '../presentation/viewmodel/state/LocalTimeInput.ts';
import type { InteractionPorts } from './InteractionPorts.ts';
import { ReadingViewModelFactory } from './ReadingViewModelFactory.ts';
import { ThemeViewModelFactory } from './ThemeViewModelFactory.ts';

/**
 * Creates the React islands' view models with their use cases, on whichever ports it is given: the
 * browser's for hydration, memory ones for the build, so both render an island the same way. The
 * static pages use the theme and reading factories directly, as they need nothing else.
 */
export class InteractionViewModelFactory {
    private readonly ports: InteractionPorts;
    private readonly theme: ThemeViewModelFactory;
    private readonly reading: ReadingViewModelFactory;
    private readonly header: { readonly brand: BrandCopy; readonly routes: SiteRoutes };

    constructor(ports: InteractionPorts, header: { readonly brand: BrandCopy; readonly routes: SiteRoutes }) {
        this.ports = ports;
        this.theme = new ThemeViewModelFactory(ports);
        this.reading = new ReadingViewModelFactory(ports.scrollMetrics);
        this.header = header;
    }

    themeToggle(): ThemeToggleViewModel {
        return this.theme.themeToggle();
    }

    /** The navigation for a page it may mark ("home", "writing", "privacy"), or null for none. */
    navigation(page: string | null): NavigationViewModel {
        return new NavigationViewModel(page, this.ports.sectionVisibility, this.header);
    }

    menu(): MenuViewModel {
        return new MenuViewModel();
    }

    readingProgress(): ReadingProgressViewModel {
        return this.reading.readingProgress();
    }

    tableOfContents(sections: readonly { readonly id: string; readonly label: string }[], compact: boolean): TableOfContentsViewModel {
        return this.reading.tableOfContents(sections, compact);
    }

    copyLink(input: CopyButtonInput): CopyLinkViewModel {
        return new CopyLinkViewModel(new CopyText(this.ports.clipboard), input);
    }

    /** A city's local time, told by the ports' clock. */
    localTime(input: LocalTimeInput): LocalTimeViewModel {
        return new LocalTimeViewModel(this.ports.clock, { formatter: new LocalTimeFormatter(), fits: new FigureFit() }, input);
    }
}
