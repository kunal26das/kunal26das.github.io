import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryClipboardWriter } from '../../../src/adapters/memory/InMemoryClipboardWriter.ts';
import { CopyText } from '../../../src/application/usecase/CopyText.ts';
import { CopyLinkViewModel } from '../../../src/presentation/viewmodel/CopyLinkViewModel.ts';
import type { CopyLinkState } from '../../../src/presentation/viewmodel/state/CopyLinkState.ts';

const link = { label: 'Copy article link', value: 'https://example.com/blog/sample/', copied: 'Article link copied.' };

describe('CopyLinkViewModel', () => {
    it('starts hidden, idle and silent, as the build renders it', () => {
        const viewModel = new CopyLinkViewModel(new CopyText(new InMemoryClipboardWriter()), link);
        assert.deepEqual(viewModel.state, { label: 'Copy article link', hidden: true, busy: false, status: '' });
    });

    it('appears once started', () => {
        const viewModel = new CopyLinkViewModel(new CopyText(new InMemoryClipboardWriter()), link);
        viewModel.start();
        assert.equal(viewModel.state.hidden, false);
    });

    it('copies the address, busy while copying, then confirms', async () => {
        const clipboard = new InMemoryClipboardWriter();
        const viewModel = new CopyLinkViewModel(new CopyText(clipboard), link);
        viewModel.start();
        const seen: CopyLinkState[] = [];
        viewModel.subscribe(state => seen.push(state));
        await viewModel.copy();
        assert.equal(clipboard.text, 'https://example.com/blog/sample/');
        assert.deepEqual(seen.map(state => [state.busy, state.status]), [[true, ''], [false, 'Article link copied.']]);
    });

    it('is idle again after every copy, however many times it is pressed', async () => {
        const viewModel = new CopyLinkViewModel(new CopyText(new InMemoryClipboardWriter()), link);
        viewModel.start();
        await viewModel.copy();
        await viewModel.copy();
        assert.deepEqual(viewModel.state, { label: 'Copy article link', hidden: false, busy: false, status: 'Article link copied.' });
    });

    it('offers the address to copy by hand when the clipboard refuses', async () => {
        const viewModel = new CopyLinkViewModel(new CopyText(new InMemoryClipboardWriter(false)), link);
        await viewModel.copy();
        assert.equal(viewModel.state.status, 'Copy this address: https://example.com/blog/sample/');
        assert.equal(viewModel.state.busy, false);
    });
});
