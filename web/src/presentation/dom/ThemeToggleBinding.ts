import type { ThemeToggleViewModel } from '../viewmodel/ThemeToggleViewModel.ts';
import type { ThemeToggleState } from '../viewmodel/state/ThemeToggleState.ts';

/**
 * Binds a static page's theme toggle (the button marked data-theme-toggle) to the theme toggle view
 * model: the button shows the model's label, accessible name and visibility, and a click toggles.
 */
export class ThemeToggleBinding {
    private readonly button: HTMLElement;
    private readonly viewModel: ThemeToggleViewModel;

    constructor(button: HTMLElement, viewModel: ThemeToggleViewModel) {
        this.button = button;
        this.viewModel = viewModel;
    }

    /** Renders the current state and keeps the button in step with the view model; returns a function that unbinds. */
    bind(): () => void {
        const render = (state: ThemeToggleState): void => {
            this.button.textContent = state.label;
            this.button.setAttribute('aria-label', state.ariaLabel);
            this.button.hidden = state.hidden;
        };
        const onClick = (): void => this.viewModel.toggle();
        render(this.viewModel.state);
        const unsubscribe = this.viewModel.subscribe(render);
        this.button.addEventListener('click', onClick);
        return () => {
            unsubscribe();
            this.button.removeEventListener('click', onClick);
        };
    }
}
