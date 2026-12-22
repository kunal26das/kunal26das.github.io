import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { ViewModel } from '../common/ViewModel.ts';

/**
 * How React views bind to view models. A view calls ViewModelHook.useViewModel(viewModel) to read its
 * state and re-render whenever it changes (through useSyncExternalStore). The view model starts
 * after the view mounts and is disposed when it unmounts, so the build, which never mounts, and the
 * browser's hydrating render both see the view model's initial state.
 */
export class ViewModelHook {
    /** The view model's current state, subscribing the calling component to its changes. */
    static useViewModel<S>(viewModel: ViewModel<S>): S {
        const subscribe = useCallback((onChange: () => void) => viewModel.subscribe(onChange), [viewModel]);
        const snapshot = useCallback(() => viewModel.state, [viewModel]);
        const state = useSyncExternalStore(subscribe, snapshot, snapshot);
        useEffect(() => {
            viewModel.start();
            return () => viewModel.dispose();
        }, [viewModel]);
        return state;
    }
}
