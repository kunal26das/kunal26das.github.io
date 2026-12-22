import type { CopyLinkViewModel } from '../viewmodel/CopyLinkViewModel.ts';
import { ViewModelHook } from './ViewModelHook.ts';

/** Copies a fixed address and reports the result in a polite live region. Hidden until it can work. */
export function CopyButton({ viewModel }: { readonly viewModel: CopyLinkViewModel }) {
    const state = ViewModelHook.useViewModel(viewModel);
    return (
        <>
            <button
                className="quiet-button"
                type="button"
                hidden={state.hidden}
                disabled={state.busy}
                onClick={() => void viewModel.copy()}
            >
                {state.label}
            </button>
            <span className="action-status" role="status" aria-live="polite">{state.status}</span>
        </>
    );
}
