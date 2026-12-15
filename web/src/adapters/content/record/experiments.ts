import type { ProjectRecord } from '../schema/ProjectRecord.ts';

// Libraries and experiments, ordered as in the résumé's projects list. Games stay out of this
// selection: they are linked from the footer and the game collection instead.
export const experiments: readonly ProjectRecord[] = [
    {
        name: 'Startup',
        description: 'This Kotlin Multiplatform library starts app components in dependency order, using AndroidX App Startup on Android.',
        links: [
            { label: 'Website', href: 'https://kunal26das.github.io/startup/' },
            { label: 'Source', href: 'https://github.com/kunal26das/startup' },
            { label: 'Article', href: '/blog/startup-dependency-graph/' },
        ],
    },
    {
        name: 'DOOM',
        description: 'I ported the 1993 original to Kotlin Multiplatform, so one Compose codebase runs it on Android, iOS, desktop and the web.',
        links: [
            { label: 'Play in the browser', href: '/doom/' },
            { label: 'Source', href: 'https://github.com/kunal26das/doom' },
            { label: 'Article', href: '/blog/doom-kotlin-port/' },
        ],
    },
    {
        name: 'AlgoScope',
        description: 'This Flutter app records algorithms as frames you can pause, step through and replay.',
        links: [
            { label: 'Source', href: 'https://github.com/kunal26das/codes' },
            { label: 'Article', href: '/blog/algoscope-visualizing-algorithms/' },
        ],
    },
    {
        name: 'Involute Explorer',
        description: 'This interactive study of the involute, the curve behind gear teeth, has live geometry and a distance table.',
        links: [{ label: 'Open the explorer', href: '/involute/' }],
    },
    {
        name: 'This résumé',
        description: 'One annotated source filters itself to a full, two-page or one-page copy in the browser, with shareable links and PDF export.',
        links: [{ label: 'Open the résumé', href: '/resume/' }],
    },
];
