import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Link } from '../../../src/domain/model/Link.ts';

describe('Link', () => {
    it('holds a label and a destination', () => {
        const link = new Link('Licious on Google Play', 'https://play.google.com/store/apps/details?id=com.licious');
        assert.equal(link.label, 'Licious on Google Play');
        assert.equal(link.href, 'https://play.google.com/store/apps/details?id=com.licious');
        assert.ok(Object.isFrozen(link));
    });

    it('accepts site paths, anchors and mailto addresses', () => {
        assert.equal(new Link('Website', '/touche/').href, '/touche/');
        assert.equal(new Link('Build', '#licious-build').href, '#licious-build');
        assert.equal(new Link('Email', 'mailto:kunal26das@gmail.com').href, 'mailto:kunal26das@gmail.com');
    });

    it('rejects a blank label or an unusable destination', () => {
        assert.throws(() => new Link('', '/'), { message: /Link label must be non-blank text/ });
        assert.throws(() => new Link('Source', 'github.com/kunal26das'), { message: /Link "Source" must start with/ });
        assert.throws(() => new Link('Run', 'javascript:void(0)'), RangeError);
    });
});
