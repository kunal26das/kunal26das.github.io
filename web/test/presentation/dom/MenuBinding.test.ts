import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MenuBinding } from '../../../src/presentation/dom/MenuBinding.ts';
import { MenuViewModel } from '../../../src/presentation/viewmodel/MenuViewModel.ts';
import { FakeDocument } from '../../fixture/FakeDocument.ts';
import { FakeElement } from '../../fixture/FakeElement.ts';

/**
 * A page with a .home-menu disclosure (a summary and two links) and, outside it, a heading and a
 * link that counts the clicks that reach it.
 */
function setUp() {
    const document = new FakeDocument();
    const summary = new FakeElement('summary', document);
    const links = [new FakeElement('a', document, { hash: '#experience' }), new FakeElement('a', document)];
    const menu = new FakeElement('details', document).append(summary, new FakeElement('nav', document).append(...links));
    const outside = new FakeElement('h1', document);
    const pageLink = new FakeElement('a', document);
    const followed: unknown[] = [];
    pageLink.addEventListener('click', event => followed.push(event));
    const viewModel = new MenuViewModel();
    const unbind = new MenuBinding(viewModel).attach(menu as never);
    /** The visitor opens the menu with its Menu button. */
    const open = (): void => {
        summary.click();
        menu.open = true;
        menu.deliverToggle();
    };
    const escape = () => document.dispatch('keydown', { key: 'Escape', target: document.activeElement });
    return { document, summary, links, menu, outside, pageLink, followed, viewModel, unbind, open, escape };
}

describe('MenuBinding', () => {
    it('follows the disclosure as it opens and closes', () => {
        const { menu, viewModel, open } = setUp();
        open();
        assert.equal(viewModel.state.open, true);
        menu.open = false;
        menu.deliverToggle();
        assert.equal(viewModel.state.open, false);
    });

    it('closes when one of its links is followed, and lets the link work', () => {
        const { links, menu, viewModel, open } = setUp();
        open();
        const { press, click } = links[1]!.tap();
        assert.equal(menu.open, false);
        assert.equal(viewModel.state.open, false);
        assert.equal(press.defaultPrevented || click.defaultPrevented, false, 'the link is followed');
    });

    it('stays open on a tap inside it that is not on a link', () => {
        const { menu, open } = setUp();
        open();
        const { click } = menu.querySelector('nav')!.tap();
        assert.equal(menu.open, true);
        assert.equal(click.defaultPrevented, false);
    });

    it('spends the first tap outside the open menu on closing it: the tap reaches nothing under it', () => {
        const { menu, pageLink, followed, open } = setUp();
        open();
        const { press, release, click } = pageLink.tap();
        assert.equal(menu.open, false);
        for (const event of [press, release, click]) {
            assert.equal(event.defaultPrevented, true, `the ${event.type} does nothing`);
            assert.equal(event.propagationStopped, true, `the ${event.type} stops before the page hears it`);
        }
        assert.deepEqual(followed, [], 'the link under the tap is not followed');
    });

    it('keeps the context menu of a long press outside the open menu from the page', () => {
        const { menu, pageLink, open } = setUp();
        open();
        pageLink.press();
        const longPress = pageLink.contextMenu();
        assert.equal(menu.open, false);
        assert.equal(longPress.defaultPrevented && longPress.propagationStopped, true, 'no context menu, and the page hears nothing');
        pageLink.release();
        pageLink.click();
        assert.equal(pageLink.contextMenu().propagationStopped, false, 'once the press is over, context menus work again');
    });

    it('lets the next tap outside through once the menu is closed', () => {
        const { pageLink, followed, open } = setUp();
        open();
        pageLink.tap();
        const { press, release, click } = pageLink.tap();
        assert.equal(press.defaultPrevented || release.propagationStopped || click.defaultPrevented || click.propagationStopped, false);
        assert.equal(followed.length, 1);
    });

    it('closes on a tap outside even before the toggle event of the opening arrives', () => {
        const { menu, pageLink, followed } = setUp();
        menu.open = true;
        pageLink.tap();
        assert.equal(menu.open, false);
        assert.deepEqual(followed, []);
    });

    it('lets taps outside a closed menu through', () => {
        const { outside, pageLink, followed } = setUp();
        const { press, click } = outside.tap();
        assert.equal(press.defaultPrevented || click.defaultPrevented, false);
        pageLink.tap();
        assert.equal(followed.length, 1);
    });

    it('closes an open menu the wide layout hides on a tap outside, and lets that tap through', () => {
        const { menu, pageLink, followed, open } = setUp();
        open();
        menu.rendered = false;
        pageLink.tap();
        assert.equal(menu.open, false);
        assert.equal(followed.length, 1);
    });

    it('ignores presses with other buttons, and lets a keyboard click outside close the menu and go ahead', () => {
        const { menu, pageLink, followed, open } = setUp();
        open();
        const event = pageLink.press({ button: 2 });
        assert.equal(event.defaultPrevented || event.propagationStopped, false);
        assert.equal(menu.open, true, 'a right press does not close the menu');
        const click = pageLink.click({ detail: 0 });
        assert.equal(menu.open, false);
        assert.equal(click.defaultPrevented, false);
        assert.equal(followed.length, 1);
    });

    it('closes on Escape, moves focus back to the Menu button and keeps the key from the page', () => {
        const { document, links, summary, menu, open, escape } = setUp();
        open();
        links[0]?.focus();
        const event = escape();
        assert.equal(menu.open, false);
        assert.equal(document.activeElement, summary);
        assert.equal(event.defaultPrevented, true, 'a game listening for Escape leaves it alone');
    });

    it('leaves focus and the key alone on Escape while the menu is closed', () => {
        const { document, outside, escape } = setUp();
        outside.focus();
        const event = escape();
        assert.equal(document.activeElement, outside);
        assert.equal(event.defaultPrevented, false);
    });

    it('counts the disclosure as open even before its toggle event arrives', () => {
        const { document, summary, menu, escape } = setUp();
        menu.open = true;
        escape();
        assert.equal(menu.open, false);
        assert.equal(document.activeElement, summary);
    });

    it('closes when focus moves on past it, as tabbing beyond its last link or back past the Menu button does', () => {
        const { document, summary, links, menu, pageLink, open } = setUp();
        open();
        links[1]?.focus();
        links[1]!.moveFocus(pageLink);
        assert.equal(menu.open, false);
        assert.equal(document.activeElement, pageLink, 'focus stays where it went');
        open();
        summary.moveFocus(pageLink);
        assert.equal(menu.open, false);
    });

    it('stays open while focus moves within it, or leaves the page for another window', () => {
        const { summary, links, menu, open } = setUp();
        open();
        summary.moveFocus(links[0]!);
        links[0]!.moveFocus(links[1]!);
        assert.equal(menu.open, true);
        links[1]!.moveFocus(null);
        assert.equal(menu.open, true);
    });

    it('ignores other keys', () => {
        const { document, menu, open } = setUp();
        open();
        document.dispatch('keydown', { key: 'ArrowDown' });
        assert.equal(menu.open, true);
    });

    it('binds nothing without a menu, so it can serve as a React ref', () => {
        const binding = new MenuBinding(new MenuViewModel());
        assert.doesNotThrow(() => binding.attach(null)());
    });

    it('removes every listener once unbound', () => {
        const { document, links, menu, pageLink, followed, unbind, open } = setUp();
        unbind();
        for (const type of ['click', 'pointerdown', 'pointerup', 'contextmenu', 'keydown']) assert.equal(document.listenerCount(type), 0, type);
        assert.equal(menu.listenerCount('toggle'), 0);
        assert.equal(menu.listenerCount('focusout'), 0);
        assert.ok(links.every(link => link.listenerCount('click') === 0));
        open();
        links[0]?.click();
        assert.equal(menu.open, true, 'an unbound menu no longer closes');
        pageLink.tap();
        assert.equal(followed.length, 1, 'nor holds back a tap');
    });
});
