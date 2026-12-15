import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { KeyFigure } from '../../../src/domain/model/KeyFigure.ts';

describe('KeyFigure', () => {
    it('holds the figure as written, the words that read on from it and an optional label', () => {
        const figure = new KeyFigure('100%', 'of error reports were silently discarded by a filter for seven months.', 'Reliability and monitoring');
        assert.deepEqual([figure.value, figure.text, figure.label], ['100%', 'of error reports were silently discarded by a filter for seven months.', 'Reliability and monitoring']);
        assert.equal(new KeyFigure('2 weeks', 'to the first production release.').label, null);
        assert.equal(new KeyFigure('3', 'Gradle modules').text, 'Gradle modules', 'a short label finishes nothing, and may end without a full stop');
        assert.ok(Object.isFrozen(figure));
    });

    it('rejects a figure without a digit, and blank words or label', () => {
        assert.throws(() => new KeyFigure('Six', 'third-party SDKs decommissioned.'), { message: 'Figure "Six" must contain a digit: a figure is a number from the résumé.' });
        assert.throws(() => new KeyFigure('', 'Nothing.'), { message: /Figure must be non-blank/ });
        assert.throws(() => new KeyFigure('418', ' '), { message: /Figure "418" text must be non-blank/ });
        assert.throws(() => new KeyFigure('418', 'pull requests.', ' '), { message: /Figure "418" label must be non-blank/ });
    });

    it('rejects words that stop mid-sentence, on a colon or a comma', () => {
        for (const text of ['pull requests, as follows:', 'pull requests,', 'pull requests;', 'pull requests —']) {
            assert.throws(() => new KeyFigure('418', text), { message: /ends mid-sentence/ }, text);
        }
    });
});
