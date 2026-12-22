import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SiteFooterFactory } from '../../../src/presentation/common/SiteFooterFactory.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const footer = new SiteFooterFactory(PresentationFixture.getProfile(), 2026, PresentationFixture.routes());

describe('SiteFooterFactory', () => {
    it('states the year and where Kunal works from', () => {
        assert.equal(footer.create(null).copyright, '© 2026 Ada Example, Pune');
    });

    it('links to Writing, the feed, Games, Privacy and GitHub, in that order', () => {
        assert.deepEqual(footer.create(null).links.map(link => [link.label, link.href]), [
            ['Writing', '/blog/'],
            ['RSS feed', '/feed.xml'],
            ['Games', '/games/'],
            ['Privacy', '/privacy/'],
            ['GitHub', 'https://github.com/ada'],
        ]);
    });

    it('marks Writing or Privacy as the current page, and nothing elsewhere', () => {
        const current = (page: string | null): (string | undefined)[] => footer.create(page).links.map(link => link.current);
        assert.deepEqual(current('writing'), ['page', undefined, undefined, undefined, undefined]);
        assert.deepEqual(current('privacy'), [undefined, undefined, undefined, 'page', undefined]);
        assert.deepEqual(current('home'), [undefined, undefined, undefined, undefined, undefined]);
        assert.deepEqual(current(null), [undefined, undefined, undefined, undefined, undefined]);
    });

    it('rejects a year that is not a whole number', () => {
        assert.throws(() => new SiteFooterFactory(PresentationFixture.getProfile(), 2026.5, PresentationFixture.routes()), RangeError);
    });
});
