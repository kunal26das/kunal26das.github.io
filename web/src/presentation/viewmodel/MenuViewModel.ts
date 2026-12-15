import { ViewModel } from '../common/ViewModel.ts';
import type { MenuState } from './state/MenuState.ts';

/**
 * The small-screen menu, a disclosure. Its commands keep its open state: it closes when one of its
 * links is followed, on Escape, on a tap or click outside it and when focus moves on past it. The
 * open menu dims the page behind it, so the first tap or click outside it is spent on closing it and
 * activates nothing under it. Without JavaScript the disclosure still opens and closes on its own.
 */
export class MenuViewModel extends ViewModel<MenuState> {
    /** Whether the press under way began outside the open menu and closed it, so its click is spent as well. */
    private pressSpent = false;

    constructor() {
        super({ open: false });
    }

    /** The disclosure reports whether it is open. */
    toggled(open: boolean): void {
        this.update({ open });
    }

    /** Closes the menu, as following one of its links does. */
    close(): void {
        this.update({ open: false });
    }

    /**
     * Escape: closes the menu when it is open. Returns true when it did, so the view can move focus
     * back to the Menu button and keep the key from the page; false when the menu was already closed.
     */
    dismiss(): boolean {
        if (!this.state.open) return false;
        this.close();
        return true;
    }

    /**
     * Focus leaves the Menu button or one of the menu's links. When it moves to something on the page
     * outside the menu, as when a keyboard user tabs past the last link or back past the Menu button,
     * the menu closes, so it never stays open over the part of the page that has focus. Focus that
     * moves within the menu, or leaves the page for another window, leaves the menu as it was.
     */
    focusLeft(focus: { readonly outside: boolean }): void {
        if (focus.outside) this.close();
    }

    /**
     * A tap or click begins, inside the menu or outside it. One outside the menu closes it. When the
     * menu was open on screen, the press is spent on closing it: this returns true, and the view keeps
     * the press, and the click it ends in, from reaching whatever lies under it. A menu that the wide
     * layout hides closes without stopping anything, since nothing showed that it was open.
     */
    pressed(press: { readonly outside: boolean; readonly onScreen: boolean }): boolean {
        this.pressSpent = this.state.open && press.outside && press.onScreen;
        if (press.outside) this.close();
        return this.pressSpent;
    }

    /**
     * Whether the press under way was spent on closing the menu, until its click: the view stops
     * what follows from it as well, its release and the context menu a long press opens.
     */
    spent(): boolean {
        return this.pressSpent;
    }

    /**
     * A click: the end of a tap or click, or the keyboard activating something. Returns true for the
     * click that ends a spent press, so the view stops it too. Any other click outside the menu closes
     * it and goes ahead, as a keyboard user who leaves the menu and activates something means to.
     */
    clicked(click: { readonly outside: boolean; readonly fromPointer: boolean }): boolean {
        const spent = click.fromPointer && this.pressSpent;
        if (click.fromPointer) this.pressSpent = false;
        if (click.outside) this.close();
        return spent;
    }
}
