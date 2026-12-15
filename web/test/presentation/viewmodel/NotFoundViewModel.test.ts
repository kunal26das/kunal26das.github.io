import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NotFoundViewModel } from '../../../src/presentation/viewmodel/NotFoundViewModel.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const viewModel = new NotFoundViewModel({ ...PresentationFixture.pageTools(), copy: PresentationFixture.notFoundCopy() });
const state = viewModel.state;

describe('NotFoundViewModel', () => {
    it('marks nothing in the header or footer', () => {
        assert.deepEqual(state.header, { name: 'SiteHeader', props: { page: null } });
        assert.ok(state.footer.links.every(link => link.current === undefined));
    });

    it('leads to the destinations its copy names, each described on a tile in the colour of what it leads to', () => {
        assert.deepEqual([state.title, state.intro], ['There’s no page at this address', 'It may have moved.']);
        assert.deepEqual(state.destinations, [
            { href: '/', label: 'Home', note: 'Experience and contact details', tile: 'bento-tile tone-cobalt-deep' },
            { href: '/blog/', label: 'Writing', note: 'Articles', tile: 'bento-tile tone-sky' },
        ]);
    });

    it('gives the résumé and the games their colours, and any other destination a neutral tile', () => {
        const copy = PresentationFixture.notFoundCopy();
        const tiles = new NotFoundViewModel({
            ...PresentationFixture.pageTools(),
            copy: {
                ...copy,
                destinations: [
                    { href: '/resume/', label: 'Résumé', note: 'The record' },
                    { href: '/games/', label: 'Games', note: 'Play' },
                    { href: '/involute/', label: 'Involute', note: 'Gears' },
                ],
            },
        }).state.destinations.map(destination => destination.tile);
        assert.deepEqual(tiles, ['bento-tile tone-navy', 'bento-tile tone-sky-deep', 'bento-tile']);
    });

    it('names the app pages as a list ending in "or"', () => {
        assert.equal(state.apps.intro, 'Looking for an app’s policies? Start from its page: ');
        assert.deepEqual(state.apps.links, [
            { href: '/one/', label: 'One', separator: undefined },
            { href: '/two/', label: 'Two', separator: ', ' },
            { href: '/three/', label: 'Three', separator: ' or ' },
        ]);
        assert.equal(state.apps.end, '.');
    });

    it('is written to 404.html and kept out of search', () => {
        const page = viewModel.page;
        assert.deepEqual([page.path, page.file, page.styles], ['/404.html', '404.html', ['/assets/site.css', '/assets/writing.css']]);
        assert.equal(page.metadata.title, 'Page not found — Ada Example');
        assert.deepEqual([page.metadata.robots, page.metadata.canonical, page.metadata.jsonLd], ['noindex', undefined, undefined]);
    });
});
