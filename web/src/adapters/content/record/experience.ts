import type { RoleRecord } from '../schema/RoleRecord.ts';

// Every figure here comes from projects/resume/src/resume.html. The homepage lists every role the
// résumé describes, including the two it hides by default (marked data-off: Wish and Flickerwall).
// Dates are ISO 8601 (to the month or the year); the page formats them, and a null end reads as
// "present".
//
// Each employer owns one colour family on the homepage. A role's primary figures (the strongest
// few) lead its groups, or are listed in figures for a role without groups; its supporting figures
// follow in sets, in the same row of figure tiles. A figure's text reads on from the figure and
// finishes its sentence, keeping the résumé's qualifiers. A role's modules are shown as a fraction,
// "13/14", read as "13 of 14", so their caption reads on from it and states no count of its own.
export const experience: readonly RoleRecord[] = [
    {
        id: 'flickerwall',
        company: 'Flickerwall',
        title: 'Senior Mobile Platform Engineer',
        family: 'magenta',
        start: '2026-08',
        end: null,
        place: 'Bengaluru, part-time',
        context: 'Flickerwall runs digital signage on TVs, browsers and desktops. Working part-time, I built its new screen player from the first commit, written to replace a Kotlin Android TV app and a Next.js web player.',
        modules: { total: 73, mine: 73, caption: 'workspaces, from the first commit' },
        figures: [
            { value: '5', label: 'One codebase', text: 'platforms run the player from one React Native codebase: Android TV and Fire TV, LG webOS, Samsung Tizen, the browser and Electron desktop.' },
        ],
        supporting: [
            {
                figures: [
                    { value: '16', text: 'minor versions, one at a time, took React Native from 0.73 to 0.89 in two releases within a week, with React 19, the New Architecture and Hermes V1.' },
                    { value: '40', text: 'packages across 5 brands were built, checked and published by one release workflow for release 5.1.0.' },
                ],
            },
        ],
        points: [
            'I built a self-updater for sideloaded Android screens that starts before React Native, so even a release that crashes in JavaScript can still be replaced.',
            'I have shipped every one of its releases since September 2026.',
        ],
        stack: ['React Native', 'TypeScript', 'Kotlin', 'Electron'],
        links: [
            { label: 'Flickerwall’s website', href: 'https://www.flickerwall.com/' },
        ],
    },
    {
        id: 'licious',
        company: 'Licious',
        title: 'Senior Mobile Engineer',
        family: 'cobalt',
        start: '2024-04',
        end: '2026-12',
        place: 'Bengaluru, hybrid',
        context: 'Licious delivers fresh meat and seafood through one hybrid app, with Android, iOS and React Native in a single repository.',
        modules: { total: 14, mine: 13, caption: 'modules of the app' },
        groups: [
            {
                id: 'licious-build',
                title: 'Build and architecture',
                figure: { value: '1,679', text: 'files in the monolith I decomposed into focused libraries for notifications, monitoring, preferences, attribution and in-app updates.' },
                points: [
                    'I authored every Gradle build script.',
                    'I collapsed three hand-maintained version declarations across npm, Gradle and Xcode into a single source of truth that reaches every target and build configuration.',
                ],
            },
            {
                id: 'licious-monitoring',
                title: 'Reliability and monitoring',
                figure: { value: '100%', text: 'of error reports were silently discarded by a filter for seven months. I found it and restored reporting.' },
                points: [
                    'I designed one monitoring interface and implemented it in Kotlin, Swift and TypeScript, so Firebase, Sentry and New Relic sit behind it interchangeably. I proved it by adding New Relic across all three platforms and removing it four months later. The removal touched the monitoring module and nothing else.',
                    'I created the startup measurement package on which eight other engineers have since shipped seven more trackers.',
                ],
            },
            {
                id: 'licious-release',
                title: 'Release engineering',
                figure: { value: '418', text: 'pull requests reviewed from 26 engineers over two years.' },
                points: [
                    'I also ran the release train: every Android release and hotfix from 8.37.0 to 8.82.0.',
                    'I built the RevoPush Release Console solo. It turns five release rules into checks the tool enforces, so nobody can get a release wrong late at night before a launch.',
                ],
            },
            {
                id: 'licious-react-native',
                title: 'React Native platform',
                points: [
                    'I took React Native from 0.72.3 to 0.86.3 in production on Android and iOS, including React 19 and the New Architecture migration.',
                    'I built the hosting layer that lets 21 React Native screens open from native Android and iOS, and replaced a loosely typed hand-off with a checked 200-function contract written in Kotlin, Swift and TypeScript.',
                ],
            },
            {
                id: 'licious-ios',
                title: 'iOS',
                points: [
                    'I own the iOS build configuration, including the Xcode project and dependency lockfile.',
                    'I rewrote how the iOS app starts: the launch screen had been an image drawn over the tab bar, and is now a real first screen.',
                ],
            },
        ],
        stack: ['Android', 'iOS', 'React Native', 'Gradle', 'Swift', 'TypeScript'],
        links: [
            { label: 'Licious on Google Play', href: 'https://play.google.com/store/apps/details?id=com.licious' },
            { label: 'App Store', href: 'https://apps.apple.com/in/app/licious-chicken-fish-meat/id1052440342' },
        ],
    },
    {
        id: 'wish',
        company: 'Wish',
        title: 'Mobile Platform Engineer',
        family: 'teal',
        start: '2026-02',
        end: '2026-07',
        place: 'Remote, contract',
        context: 'Wish is a global shopping marketplace whose Android and iOS apps were built and released separately. On contract, I merged them into one repository and built the Kotlin Multiplatform layer between them.',
        modules: { total: 8, mine: 8, caption: 'modules of the shared Kotlin Multiplatform layer' },
        figures: [
            { value: '2→1', label: 'Monorepo and shared layer', text: 'platform repositories, merged with their full history intact: 10,966 iOS files and 7,332 Android files.' },
        ],
        supporting: [
            {
                figures: [
                    { value: '128', text: 'Kotlin files in the shared layer compile into both the Android and the iOS app.' },
                    { value: '4', text: 'implementations of one analytics interface, each a shared module on both platforms: Firebase, Facebook, AppsFlyer and a debug logger.' },
                ],
            },
        ],
        points: [
            'I shipped a Compose Multiplatform screen into the production shopping app: the FAQ, written once and rendered natively by both apps.',
            'I collapsed Android and iOS version numbering into one file that drives both builds, so the two apps can no longer ship under different version numbers.',
        ],
        stack: ['Android', 'iOS', 'Kotlin Multiplatform', 'Compose Multiplatform'],
        links: [
            { label: 'Wish on Google Play', href: 'https://play.google.com/store/apps/details?id=com.contextlogic.wish' },
            { label: 'App Store', href: 'https://apps.apple.com/us/app/wish-shopping-made-fun/id530621395' },
        ],
    },
    {
        id: 'alle',
        company: 'Alle',
        title: 'Founding Android Engineer',
        family: 'violet',
        start: '2023-12',
        end: '2024-03',
        place: 'Bengaluru',
        context: 'Alle was an AI fashion and lifestyle assistant, which I built alone from an empty repository to the Play Store.',
        modules: { total: 28, mine: 28, caption: 'modules, built alone' },
        figures: [
            { value: '2 weeks', label: 'Architecture and build', text: 'to the first production release, then grown into 28 Gradle modules with the layering enforced by the build itself.' },
        ],
        supporting: [
            {
                figures: [
                    { value: '19', text: 'of the 28 modules are plain Kotlin libraries with no Android dependency.' },
                    { value: '73', text: 'places record analytics. Adding a vendor to the five-destination fan-out changes none of them.' },
                ],
            },
        ],
        points: [
            'I built “Ask Alle”, a streaming AI stylist with word-by-word responses. An answer cut off by a dropped connection is marked incomplete and can be regenerated instead of failing.',
        ],
        stack: ['Android', 'Jetpack Compose', 'Ktor', 'Multi-module Gradle'],
    },
    {
        id: 'koo',
        company: 'Koo',
        title: 'Android Engineer',
        family: 'emerald',
        start: '2022',
        end: '2023',
        place: 'Bengaluru',
        context: 'Koo was a multilingual microblogging network, with a 93-module codebase mid-migration from Java to Kotlin.',
        modules: { total: 93, mine: 3, caption: 'modules of the codebase' },
        supporting: [
            {
                label: 'Feed media performance',
                figures: [
                    { value: '200', text: 'posts ahead is how far my image prefetching loads in all 4 feeds, with memory and disk caching tuned for a media-heavy timeline.' },
                ],
            },
            {
                label: 'The rewards programme I owned',
                figures: [
                    { value: '3', text: 'Gradle modules' },
                    { value: '6', text: 'screens' },
                    { value: '11', text: 'REST endpoints' },
                ],
            },
        ],
        points: [
            'I shipped the language and country feed filter across 4 feeds, refreshing in place rather than reloading the whole timeline.',
        ],
        stack: ['Android', 'Kotlin', 'Jetpack Compose', 'Room', 'WorkManager'],
    },
    {
        id: 'powerplay',
        company: 'Powerplay',
        title: 'Founding Android Engineer',
        family: 'pink',
        start: '2020',
        end: '2022',
        place: 'Bengaluru',
        context: 'Powerplay makes construction project-management software. I joined as the founding Android engineer and stayed through to 14 modules and version 547.',
        modules: { total: 14, mine: 14, caption: 'modules, split out by me' },
        figures: [
            { value: '50,000', label: 'Growth', text: 'users in one month, from the campaign whose attribution I built.' },
            { value: '1,246', label: 'Codebase and build', text: 'Kotlin files across 14 Gradle modules after I migrated the app from Java, leaving zero Java files behind.' },
        ],
        supporting: [
            {
                figures: [
                    { value: '12', text: 'Indian languages in the chat product I built single-handed.' },
                    { value: '7', text: 'screens and 6 kinds of message make up that chat product.' },
                ],
            },
        ],
        points: [
            'I owned the weekly release train and the on-call rotation.',
        ],
        stack: ['Android', 'Kotlin', 'Multi-module Gradle', 'Sendbird'],
        links: [
            { label: 'Powerplay on Google Play', href: 'https://play.google.com/store/apps/details?id=in.powerplay.android.fieldapp' },
        ],
    },
];
