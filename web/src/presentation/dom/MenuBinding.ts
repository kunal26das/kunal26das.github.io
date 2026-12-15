import type { MenuViewModel } from '../viewmodel/MenuViewModel.ts';
import type { MenuState } from '../viewmodel/state/MenuState.ts';

/**
 * Binds the small-screen menu, a native <details class="home-menu"> disclosure, to the menu view
 * model. The disclosure reports when it opens or closes; following one of its links, pressing
 * Escape, a tap or click outside it and focus moving to something outside it close it, and Escape
 * moves focus back to its Menu button.
 * The first tap or click outside the open menu is spent on closing it: the document hears presses,
 * their releases, long presses' context menus and clicks while they travel down to their target,
 * before anything on the page does, and stops the spent ones there, so nothing under the dimmed
 * page is followed or activated, whether it answers presses (a game board) or clicks (a link or a
 * button). The React header
 * and the static pages share this one binding, because those events are heard on the whole
 * document. Without JavaScript the disclosure still opens and closes on its own.
 */
export class MenuBinding {
    private readonly viewModel: MenuViewModel;

    constructor(viewModel: MenuViewModel) {
        this.viewModel = viewModel;
    }

    /**
     * Binds the menu, and returns a function that unbinds it. Passing null binds nothing, so the
     * method can serve as a React ref callback, which is why it is a bound property.
     */
    readonly attach = (menu: HTMLDetailsElement | null): (() => void) => {
        if (menu === null) return () => {};
        const viewModel = this.viewModel;
        const page = menu.ownerDocument;
        const links = [...menu.querySelectorAll('a')];
        // The disclosure's own state counts first: its toggle event can arrive after a click.
        const sync = (): void => viewModel.toggled(menu.open);
        const render = (state: MenuState): void => {
            if (menu.open !== state.open) menu.open = state.open;
        };
        const outside = (event: Event): boolean => !menu.contains(event.target as Node | null);
        const stop = (event: Event): void => {
            event.preventDefault();
            event.stopPropagation();
        };
        const onToggle = (): void => sync();
        const onLink = (): void => {
            sync();
            viewModel.close();
        };
        // A press with the main button or a finger. The wide layout hides the menu, so a menu
        // without boxes is not on screen however open it is.
        const onPress = (event: PointerEvent): void => {
            if (!event.isPrimary || event.button !== 0) return;
            sync();
            if (viewModel.pressed({ outside: outside(event), onScreen: menu.getClientRects().length > 0 })) stop(event);
        };
        // A spent press's release, and the context menu a long press opens, reach nothing either.
        const onFollowUp = (event: Event): void => {
            if (viewModel.spent()) stop(event);
        };
        // A click from the keyboard has no click count (detail 0); one from a pointer counts at least one.
        const onClick = (event: MouseEvent): void => {
            sync();
            if (viewModel.clicked({ outside: outside(event), fromPointer: event.detail > 0 })) stop(event);
        };
        // Focus moving out of the menu names where it went; focus leaving the window names nothing.
        const onFocusOut = (event: FocusEvent): void => {
            const next = event.relatedTarget as Node | null;
            sync();
            viewModel.focusLeft({ outside: next !== null && !menu.contains(next) });
        };
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key !== 'Escape') return;
            sync();
            if (!viewModel.dismiss()) return;
            event.preventDefault();
            menu.querySelector('summary')?.focus();
        };
        const unsubscribe = viewModel.subscribe(render);
        menu.addEventListener('toggle', onToggle);
        menu.addEventListener('focusout', onFocusOut);
        for (const link of links) link.addEventListener('click', onLink);
        page.addEventListener('pointerdown', onPress, true);
        page.addEventListener('pointerup', onFollowUp, true);
        page.addEventListener('contextmenu', onFollowUp, true);
        page.addEventListener('click', onClick, true);
        page.addEventListener('keydown', onKeyDown);
        return () => {
            unsubscribe();
            menu.removeEventListener('toggle', onToggle);
            menu.removeEventListener('focusout', onFocusOut);
            for (const link of links) link.removeEventListener('click', onLink);
            page.removeEventListener('pointerdown', onPress, true);
            page.removeEventListener('pointerup', onFollowUp, true);
            page.removeEventListener('contextmenu', onFollowUp, true);
            page.removeEventListener('click', onClick, true);
            page.removeEventListener('keydown', onKeyDown);
        };
    };
}
