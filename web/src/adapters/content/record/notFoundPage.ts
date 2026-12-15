import type { NotFoundPageRecord } from '../schema/NotFoundPageRecord.ts';

// The page GitHub Pages serves for any missing address. Every address starts at the site root,
// because the page can be served several folders deep.
export const notFoundPage: NotFoundPageRecord = {
    metadata: {
        title: 'Page not found',
        description: 'There is no page at this address. Find your way to the portfolio, writing, résumé or app pages.',
    },
    title: 'There’s no page at this address',
    intro: 'It may have been mistyped, or the page may have moved. These pages lead everywhere else on the site.',
    destinations: [
        { href: '/', label: 'Home', note: 'Experience, projects and contact details' },
        { href: '/blog/', label: 'Writing', note: 'Articles on how my projects are built' },
        { href: '/resume/', label: 'Résumé', note: 'The full record, with PDF export' },
        { href: '/games/', label: 'Games', note: 'Snake, Minesweeper, Tetris, 2048 and more' },
    ],
    apps: {
        intro: 'Looking for an app’s privacy policy, terms or support? Start from its page: ',
        links: [
            { href: '/bounty/', label: 'Bounty' },
            { href: '/multidex-app/', label: 'Multidex' },
            { href: '/touche/', label: 'Touché' },
        ],
        end: '.',
    },
};
