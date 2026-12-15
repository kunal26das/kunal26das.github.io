import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NavigatorClipboardWriter } from '../../../src/adapters/browser/NavigatorClipboardWriter.ts';

/** A clipboard that records what it is given and answers as told. */
class FakeClipboard {
    readonly written: string[] = [];
    private readonly answer: () => Promise<void>;

    constructor(answer: () => Promise<void>) {
        this.answer = answer;
    }

    writeText(text: string): Promise<void> {
        this.written.push(text);
        return this.answer();
    }
}

describe('NavigatorClipboardWriter', () => {
    it('writes the text and reports success', async () => {
        const clipboard = new FakeClipboard(async () => {});
        assert.equal(await new NavigatorClipboardWriter({ clipboard } as never).write('https://kunal26das.github.io/blog/'), true);
        assert.deepEqual(clipboard.written, ['https://kunal26das.github.io/blog/']);
    });

    it('reports failure when the browser refuses', async () => {
        const refusing = new FakeClipboard(() => Promise.reject(new Error('NotAllowedError')));
        assert.equal(await new NavigatorClipboardWriter({ clipboard: refusing } as never).write('x'), false);
    });

    it('reports failure when writeText throws straight away', async () => {
        const broken = {
            writeText(): never {
                throw new Error('TypeError');
            },
        };
        assert.equal(await new NavigatorClipboardWriter({ clipboard: broken } as never).write('x'), false);
    });

    it('reports failure without a clipboard, or without a navigator', async () => {
        for (const navigator of [{}, { clipboard: null }, { clipboard: {} }, null, undefined]) {
            assert.equal(await new NavigatorClipboardWriter(navigator as never).write('x'), false);
        }
    });
});
