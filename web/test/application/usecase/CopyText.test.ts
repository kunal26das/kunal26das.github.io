import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CopyText } from '../../../src/application/usecase/CopyText.ts';
import type { ClipboardWriter } from '../../../src/application/port/ClipboardWriter.ts';

/** A clipboard that answers as told and remembers what it was asked to copy. */
class ScriptedClipboard implements ClipboardWriter {
    readonly written: string[] = [];
    private readonly answer: () => Promise<boolean>;

    constructor(answer: () => Promise<boolean>) {
        this.answer = answer;
    }

    write(text: string): Promise<boolean> {
        this.written.push(text);
        return this.answer();
    }
}

describe('CopyText', () => {
    it('copies the text and reports success', async () => {
        const clipboard = new ScriptedClipboard(async () => true);
        assert.equal(await new CopyText(clipboard).execute('https://kunal26das.github.io/feed.xml'), true);
        assert.deepEqual(clipboard.written, ['https://kunal26das.github.io/feed.xml']);
    });

    it('reports failure when the clipboard refuses', async () => {
        assert.equal(await new CopyText(new ScriptedClipboard(async () => false)).execute('x'), false);
    });

    it('reports failure, never rejecting, when the clipboard breaks its promise', async () => {
        const rejecting = new ScriptedClipboard(() => Promise.reject(new Error('NotAllowedError')));
        assert.equal(await new CopyText(rejecting).execute('x'), false);
        const throwing = new ScriptedClipboard(() => {
            throw new Error('No clipboard');
        });
        assert.equal(await new CopyText(throwing).execute('x'), false);
    });
});
