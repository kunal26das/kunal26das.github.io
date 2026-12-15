import { Islands } from '../presentation/common/Islands.ts';
import { MenuBinding } from '../presentation/dom/MenuBinding.ts';
import { CopyButton } from '../presentation/react/CopyButton.tsx';
import { LocalTime } from '../presentation/react/LocalTime.tsx';
import { ReadingProgress } from '../presentation/react/ReadingProgress.tsx';
import { SiteHeader } from '../presentation/react/SiteHeader.tsx';
import { TableOfContents } from '../presentation/react/TableOfContents.tsx';
import type { InteractionViewModelFactory } from './InteractionViewModelFactory.ts';
import { IslandRegistry } from './IslandRegistry.ts';

/**
 * The site's islands: each name from the Islands contract, the reader of its input and the view
 * it renders, bound to view models from the given factory. The build and the browser register the
 * same islands on different ports, so an island renders the same in both.
 */
export class SiteIslands {
    static registry(viewModels: InteractionViewModelFactory): IslandRegistry {
        return new IslandRegistry()
            .register(Islands.SITE_HEADER, Islands.siteHeaderInput, input => (
                <SiteHeader navigation={viewModels.navigation(input.page)} themeToggle={viewModels.themeToggle()} menu={new MenuBinding(viewModels.menu())} />
            ))
            .register(Islands.COPY_BUTTON, Islands.copyButtonInput, input => <CopyButton viewModel={viewModels.copyLink(input)} />)
            .register(Islands.READING_PROGRESS, () => null, () => <ReadingProgress viewModel={viewModels.readingProgress()} />)
            .register(Islands.TABLE_OF_CONTENTS, Islands.tableOfContentsInput, input => (
                <TableOfContents viewModel={viewModels.tableOfContents(input.items, input.compact)} />
            ))
            .register(Islands.LOCAL_TIME, Islands.localTimeInput, input => <LocalTime viewModel={viewModels.localTime(input)} />);
    }
}
