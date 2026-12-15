import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Guard } from '../../../src/domain/model/Guard.ts';

describe('Guard', () => {
    it('returns text unchanged, without trimming', () => {
        assert.equal(Guard.text('  Licious ', 'Company'), '  Licious ');
    });

    it('rejects empty, blank and non-string text, naming the field', () => {
        for (const value of ['', '   ', '\n\t', null, undefined, 42]) {
            assert.throws(() => Guard.text(value as never, 'Company'), { name: 'RangeError', message: /^Company must be non-blank text/ });
        }
    });

    it('treats null and undefined as absent optional text, but not blank text', () => {
        assert.equal(Guard.optionalText(null, 'Label'), null);
        assert.equal(Guard.optionalText(undefined, 'Label'), null);
        assert.equal(Guard.optionalText('July 2026', 'Label'), 'July 2026');
        assert.throws(() => Guard.optionalText(' ', 'Label'), RangeError);
    });

    it('accepts anchor ids and rejects anything a fragment could not name', () => {
        for (const value of ['licious', 'licious-build', 'a_1', 'Z']) assert.equal(Guard.anchor(value, 'Id'), value);
        for (const value of ['', '1st', '-a', 'has space', '#hash', 'é']) {
            assert.throws(() => Guard.anchor(value, 'Id'), { name: 'RangeError', message: /Id must be an anchor id/ });
        }
    });

    it('accepts lowercase hyphenated slugs only', () => {
        assert.equal(Guard.slug('doom-kotlin-port', 'Slug'), 'doom-kotlin-port');
        for (const value of ['Doom', 'a--b', '-a', 'a-', 'a_b', 'a b', '']) assert.throws(() => Guard.slug(value, 'Slug'), RangeError);
    });

    it('accepts site paths, anchors, web and mailto addresses as link destinations', () => {
        for (const value of ['/', '/blog/', '#licious-build', 'https://example.com/a?b=c', 'http://example.com', 'mailto:a@example.com']) {
            assert.equal(Guard.href(value, 'Link'), value);
        }
    });

    it('rejects relative, protocol-relative, script and spaced destinations', () => {
        for (const value of ['', 'blog/', '//evil.example', 'javascript:alert(1)', 'ftp://example.com', '/a b']) {
            assert.throws(() => Guard.href(value, 'Link'), { name: 'RangeError', message: /^Link must start with/ });
        }
    });

    it('accepts root-relative site paths only', () => {
        assert.equal(Guard.sitePath('/touche/assets/touche-icon.png', 'Icon'), '/touche/assets/touche-icon.png');
        for (const value of ['touche.png', '//cdn.example/x.png', 'https://example.com/x.png', '']) {
            assert.throws(() => Guard.sitePath(value, 'Icon'), RangeError);
        }
    });

    it('accepts https addresses and email addresses', () => {
        assert.equal(Guard.webAddress('https://linkedin.com/in/kunal26das', 'Profile'), 'https://linkedin.com/in/kunal26das');
        for (const value of ['http://example.com', 'https://', 'example.com', '']) assert.throws(() => Guard.webAddress(value, 'Profile'), RangeError);
        assert.equal(Guard.email('kunal26das@gmail.com', 'Email'), 'kunal26das@gmail.com');
        for (const value of ['a@b', 'a b@c.d', '@c.d', '']) assert.throws(() => Guard.email(value, 'Email'), RangeError);
    });

    it('checks measurements are finite and above a minimum', () => {
        assert.equal(Guard.measurement(-120.5, 'Top'), -120.5);
        assert.equal(Guard.measurement(0, 'Height', 0), 0);
        for (const value of [Number.NaN, Number.POSITIVE_INFINITY, '4' as never]) assert.throws(() => Guard.measurement(value, 'Top'), RangeError);
        assert.throws(() => Guard.measurement(-1, 'Height', 0), { message: /Height must be a finite number of at least 0/ });
    });

    it('checks whole numbers', () => {
        assert.equal(Guard.positiveInteger(1, 'Minutes'), 1);
        assert.equal(Guard.nonNegativeInteger(0, 'Modules'), 0);
        for (const value of [0, -1, 1.5, Number.NaN]) assert.throws(() => Guard.positiveInteger(value, 'Minutes'), RangeError);
        for (const value of [-1, 0.5, Number.NaN]) assert.throws(() => Guard.nonNegativeInteger(value, 'Modules'), RangeError);
    });

    it('copies and freezes lists, so later changes to the input do not leak in', () => {
        const input = ['a', 'b'];
        const list = Guard.list(input, 'Items');
        input.push('c');
        assert.deepEqual(list, ['a', 'b']);
        assert.ok(Object.isFrozen(list));
        assert.deepEqual(Guard.list([], 'Items'), []);
        assert.throws(() => Guard.list('ab' as never, 'Items'), RangeError);
    });

    it('requires non-empty lists where asked', () => {
        assert.throws(() => Guard.nonEmptyList([], 'Links'), { message: 'Links must not be empty.' });
        assert.deepEqual(Guard.nonEmptyList([1], 'Links'), [1]);
    });

    it('requires text lists to hold distinct, non-blank items', () => {
        assert.deepEqual(Guard.textList(['Android', 'iOS'], 'Runtimes'), ['Android', 'iOS']);
        assert.throws(() => Guard.textList(['Android', ' '], 'Runtimes'), { message: /Runtimes item 2 must be non-blank text/ });
        assert.throws(() => Guard.textList(['iOS', 'iOS'], 'Runtimes'), { message: 'Runtimes repeats "iOS".' });
        assert.throws(() => Guard.textList([], 'Runtimes'), { message: 'Runtimes must not be empty.' });
    });

    it('names the first repeated key', () => {
        assert.doesNotThrow(() => Guard.distinct(['a', 'b'], 'Ids'));
        assert.throws(() => Guard.distinct(['a', 'b', 'a', 'b'], 'Ids'), { message: 'Ids repeats "a".' });
    });
});
