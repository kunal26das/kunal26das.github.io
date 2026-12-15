import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SiteRoutes } from '../../../src/presentation/common/SiteRoutes.ts';

const routes = new SiteRoutes();

describe('SiteRoutes', () => {
    it('names where each page is published', () => {
        assert.deepEqual(
            [routes.home, routes.writing, routes.privacy, routes.notFound, routes.feed, routes.resume, routes.games],
            ['/', '/blog/', '/privacy/', '/404.html', '/feed.xml', '/resume/', '/games/'],
        );
        assert.ok(Object.isFrozen(routes));
    });

    it('publishes each article under the writing index, with its social card beside the site’s', () => {
        assert.equal(routes.article('doom-kotlin-port'), '/blog/doom-kotlin-port/');
        assert.equal(routes.socialCard('doom-kotlin-port'), '/assets/images/social/doom-kotlin-port.png');
    });

    it('links to a homepage section in page on the homepage and from the root elsewhere', () => {
        assert.equal(routes.section('about', true), '#about');
        assert.equal(routes.section('about', false), '/#about');
    });

    it('writes a folder’s address to its index.html and a file’s address to that file', () => {
        assert.equal(routes.fileOf('/'), 'index.html');
        assert.equal(routes.fileOf('/blog/'), 'blog/index.html');
        assert.equal(routes.fileOf('/blog/doom-kotlin-port/'), 'blog/doom-kotlin-port/index.html');
        assert.equal(routes.fileOf('/404.html'), '404.html');
        assert.throws(() => routes.fileOf('blog/'), { name: 'RangeError', message: 'A page address starts with "/", not "blog/".' });
    });
});
