import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Screenshot } from '../../../src/domain/model/Screenshot.ts';

describe('Screenshot', () => {
    it('holds where the image is on the site and what it shows', () => {
        const screen = new Screenshot('/assets/images/projects/bounty-home.webp', 'Bounty’s home screen with your balance and your groups');
        assert.deepEqual([screen.image, screen.description], ['/assets/images/projects/bounty-home.webp', 'Bounty’s home screen with your balance and your groups']);
        assert.ok(Object.isFrozen(screen));
    });

    it('rejects an image outside the site and a missing description', () => {
        assert.throws(() => new Screenshot('https://example.com/a.webp', 'A screen'), { message: /Screenshot image must be a path/ });
        assert.throws(() => new Screenshot('/assets/a.webp', ''), { message: /Screenshot "\/assets\/a.webp" description must be non-blank/ });
    });
});
