import type { ReactElement } from 'react';
import type { PageDescriptor } from '../presentation/viewmodel/state/PageDescriptor.ts';

/** One page the build renders: its view model's description of it, and its content with the islands rendered. */
export interface PageRoute extends PageDescriptor {
    /** The page's body content, its islands already rendered. */
    readonly content: ReactElement;
}
