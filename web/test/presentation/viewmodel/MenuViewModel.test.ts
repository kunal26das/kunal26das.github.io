import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MenuViewModel } from '../../../src/presentation/viewmodel/MenuViewModel.ts';

/** A menu the disclosure reports open. */
const opened = (): MenuViewModel => {
    const viewModel = new MenuViewModel();
    viewModel.toggled(true);
    return viewModel;
};

describe('MenuViewModel', () => {
    it('starts closed, as the build renders the disclosure', () => {
        assert.deepEqual(new MenuViewModel().state, { open: false });
    });

    it('keeps the open state the disclosure reports, and closes when one of its links is followed', () => {
        const viewModel = opened();
        assert.equal(viewModel.state.open, true);
        viewModel.close();
        assert.equal(viewModel.state.open, false);
    });

    it('closes on Escape, reporting whether focus should return to the Menu button', () => {
        const viewModel = new MenuViewModel();
        assert.equal(viewModel.dismiss(), false, 'nothing to close');
        viewModel.toggled(true);
        assert.equal(viewModel.dismiss(), true);
        assert.equal(viewModel.state.open, false);
    });

    it('closes when focus moves to something outside it, and stays open while focus moves within it or leaves the page', () => {
        const viewModel = opened();
        viewModel.focusLeft({ outside: false });
        assert.equal(viewModel.state.open, true);
        viewModel.focusLeft({ outside: true });
        assert.equal(viewModel.state.open, false);
    });

    it('notifies only when the open state changes', () => {
        const viewModel = new MenuViewModel();
        let changes = 0;
        viewModel.subscribe(() => changes++);
        viewModel.toggled(false);
        viewModel.toggled(true);
        viewModel.toggled(true);
        viewModel.close();
        assert.equal(changes, 2);
    });

    describe('a tap or click outside the menu', () => {
        it('closes the open menu, spending the press, what follows it and the click it ends in, so none reaches the page', () => {
            const viewModel = opened();
            assert.equal(viewModel.pressed({ outside: true, onScreen: true }), true, 'the press is spent');
            assert.equal(viewModel.state.open, false);
            assert.equal(viewModel.spent(), true, 'its release and any context menu are spent');
            assert.equal(viewModel.clicked({ outside: true, fromPointer: true }), true, 'its click is spent too');
            assert.equal(viewModel.spent(), false, 'and then nothing more');
        });

        it('spends only the first: once the menu is closed, the next tap goes ahead', () => {
            const viewModel = opened();
            viewModel.pressed({ outside: true, onScreen: true });
            viewModel.clicked({ outside: true, fromPointer: true });
            assert.equal(viewModel.pressed({ outside: true, onScreen: true }), false);
            assert.equal(viewModel.clicked({ outside: true, fromPointer: true }), false);
        });

        it('goes ahead while the menu is closed', () => {
            const viewModel = new MenuViewModel();
            assert.equal(viewModel.pressed({ outside: true, onScreen: true }), false);
            assert.equal(viewModel.spent(), false);
            assert.equal(viewModel.clicked({ outside: true, fromPointer: true }), false);
            assert.equal(viewModel.state.open, false);
        });

        it('closes an open menu the wide layout hides, without spending the tap, as nothing showed it open', () => {
            const viewModel = opened();
            assert.equal(viewModel.pressed({ outside: true, onScreen: false }), false);
            assert.equal(viewModel.state.open, false);
            assert.equal(viewModel.clicked({ outside: true, fromPointer: true }), false);
        });

        it('never spends a click from the keyboard, which closes the menu and goes ahead', () => {
            const viewModel = opened();
            assert.equal(viewModel.clicked({ outside: true, fromPointer: false }), false);
            assert.equal(viewModel.state.open, false);
        });

        it('keeps a press that ended without a click (a scroll) from spending a later click from the keyboard', () => {
            const viewModel = opened();
            viewModel.pressed({ outside: true, onScreen: true });
            assert.equal(viewModel.clicked({ outside: true, fromPointer: false }), false);
        });

        it('lets the next press decide for itself after a spent press that ended without a click', () => {
            const viewModel = opened();
            viewModel.pressed({ outside: true, onScreen: true });
            assert.equal(viewModel.pressed({ outside: true, onScreen: true }), false, 'the menu is already closed');
            assert.equal(viewModel.clicked({ outside: true, fromPointer: true }), false);
        });
    });

    describe('a tap or click inside the menu', () => {
        it('neither closes the menu nor is spent, so its links and its Menu button work', () => {
            const viewModel = opened();
            assert.equal(viewModel.pressed({ outside: false, onScreen: true }), false);
            assert.equal(viewModel.clicked({ outside: false, fromPointer: true }), false);
            assert.equal(viewModel.state.open, true);
        });
    });
});
