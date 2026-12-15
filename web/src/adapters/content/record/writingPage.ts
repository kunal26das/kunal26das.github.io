import type { WritingPageRecord } from '../schema/WritingPageRecord.ts';

// The writing index's words; the articles themselves are articles.ts.
export const writingPage: WritingPageRecord = {
    metadata: {
        title: 'Writing',
        description: 'Kunal Das writes about the structures, trade-offs and tests behind cross-platform mobile apps and libraries.',
    },
    title: 'Writing',
    intro: 'Deep dives into how my projects are built: the structures, the trade-offs, and what the tests do and don’t establish.',
    notes: {
        title: 'About these articles',
        text: 'The Startup, AlgoScope and DOOM articles describe their linked September 9 source snapshots, including what their tests do and do not establish. The Multidex article records its architecture at publication. Later versions may differ.',
        correction: {
            before: 'Found an error or a change worth noting? ',
            link: 'Email me',
            after: ' with the article link and the detail to check.',
        },
    },
    feed: {
        title: 'Follow by RSS',
        intro: 'Add the feed to your reader to get new articles when they’re published.',
        open: 'Open the RSS feed',
        copy: 'Copy feed address',
        copied: 'Feed address copied. Add it to your RSS reader.',
    },
};
