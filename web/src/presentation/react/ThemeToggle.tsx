import type { ThemeToggleViewModel } from '../viewmodel/ThemeToggleViewModel.ts';
import { ViewModelHook } from './ViewModelHook.ts';

/** The light and dark theme switch. Hidden until its view model resolves the theme in effect. */
export function ThemeToggle({ viewModel }: { readonly viewModel: ThemeToggleViewModel }) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <button
            className="theme-toggle"
            type="button"
            hidden={state.hidden}
            aria-label={state.ariaLabel}
            onClick={() => viewModel.toggle()}
        >
            {state.label}
        </button>
    );
}
