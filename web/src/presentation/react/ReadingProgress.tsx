import type { ReadingProgressViewModel } from '../viewmodel/ReadingProgressViewModel.ts';
import { ViewModelHook } from './ViewModelHook.ts';

/** A thin bar across the top of the window showing how far through the body the reader is. */
export function ReadingProgress({ viewModel }: { readonly viewModel: ReadingProgressViewModel }) {
    const state = ViewModelHook.useViewModel(viewModel);
    return <div className="reading-progress" aria-hidden="true" style={state.style} />;
}
