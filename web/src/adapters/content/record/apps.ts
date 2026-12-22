import type { ProjectRecord } from '../schema/ProjectRecord.ts';

// Apps on Google Play, ordered as in the résumé's projects list. Games stay out of this selection:
// they are linked from the footer and the game collection instead. Icons and screenshots are
// product imagery, published as WebP under site/assets/images/projects/ at twice the size the
// homepage shows them. Yify's icon is terracotta, off the palette, so its tile leads with its name.
// The homepage's app listing is paused for now: ServerComposition passes none of these, and
// passing `apps` there again lists them.
export const apps: readonly ProjectRecord[] = [
    {
        id: 'touche',
        name: 'Touché',
        icon: '/assets/images/projects/touche-icon.webp',
        built: 'Kotlin, Jetpack Compose and Room',
        description: 'Touché is a notification manager for Android. Search the notifications you swiped away, dismiss the ones you never want automatically, and keep the history on your phone.',
        links: [
            { label: 'Website', href: '/touche/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=io.github.kunal26das.touche' },
            { label: 'Privacy policy', href: 'https://touche-84483.web.app/privacy' },
        ],
        screens: [
            { image: '/assets/images/projects/touche-history.webp', description: 'Touché’s notification history, with a prompt to allow notification access' },
            { image: '/assets/images/projects/touche-apps.webp', description: 'Touché’s searchable list of apps' },
            { image: '/assets/images/projects/touche-settings.webp', description: 'Touché’s settings for Chrome: automatic dismissal and notification categories' },
        ],
    },
    {
        id: 'bounty',
        name: 'Bounty',
        icon: '/assets/images/projects/bounty-icon.webp',
        built: 'Kotlin and Compose Multiplatform',
        description: 'Bounty splits bills and tracks shared expenses, balances and settlements. The core tools are free, with optional Pro insights, recurring rules and receipt scanning.',
        links: [
            { label: 'Website', href: '/bounty/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=io.github.kunal26das.bounty' },
            { label: 'Privacy policy', href: '/bounty/privacy/' },
        ],
        screens: [
            { image: '/assets/images/projects/bounty-home.webp', description: 'Bounty’s home screen with your balance and your groups' },
            { image: '/assets/images/projects/bounty-expense.webp', description: 'A Bounty expense: who paid and who shares it' },
            { image: '/assets/images/projects/bounty-balances.webp', description: 'A Bounty group’s balances: who owes and who gets back' },
        ],
    },
    {
        id: 'yify',
        name: 'Yify',
        built: 'React Native, Expo and TypeScript',
        description: 'Yify is a movie and TV discovery app with search, trailers, watchlists and watch history, released on Android and the web.',
        links: [
            { label: 'Web app', href: 'https://kunal26das.github.io/yify/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=io.github.kunal26das.yify' },
            { label: 'Source', href: 'https://github.com/kunal26das/yify' },
        ],
        screens: [
            { image: '/assets/images/projects/yify-home.webp', description: 'Yify’s home screen with rows of movies' },
        ],
    },
    {
        id: 'multidex',
        name: 'Multidex',
        icon: '/assets/images/projects/multidex-icon.webp',
        built: 'Kotlin and Compose Multiplatform',
        description: 'Multidex is a fan-made reference app for species, moves, types and abilities that keeps every entry you open available offline. One shared codebase targets Android, iOS, desktop and the web.',
        links: [
            { label: 'Web app', href: 'https://kunal26das.github.io/multidex/' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=io.github.kunal26das.multidex' },
            { label: 'Support and privacy', href: '/multidex-app/' },
        ],
    },
];
