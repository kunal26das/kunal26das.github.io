import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryClipboardWriter } from '../../../src/adapters/memory/InMemoryClipboardWriter.ts';

describe('InMemoryClipboardWriter', () => {
    it('keeps what it writes and reports success', async () => {
        const clipboard = new InMemoryClipboardWriter();
        assert.equal(clipboard.text, null);
        assert.equal(await clipboard.write('https://example.com/feed.xml'), true);
        assert.equal(clipboard.text, 'https://example.com/feed.xml');
    });

    it('refuses every write when not writable, like a browser that denies clipboard access', async () => {
        const clipboard = new InMemoryClipboardWriter(false);
        assert.equal(await clipboard.write('text'), false);
        assert.equal(clipboard.text, null);
    });
});
