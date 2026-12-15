import type { HomePageRecord } from '../schema/HomePageRecord.ts';

// The homepage's words. Every figure here comes from projects/resume/src/resume.html, including the
// roles it hides by default (the provenance test checks), and the title and descriptions must agree with profile.ts and the
// experience record (a content test checks the name, job title, city and companies).
export const homePage: HomePageRecord = {
    metadata: {
        title: 'Senior Mobile Platform Engineer (Android, iOS, React Native) | Bengaluru',
        socialTitle: 'Senior Mobile Platform Engineer',
        description: 'Kunal Das is a senior mobile platform engineer in Bengaluru, India, with six years across Android, iOS, React Native and Kotlin Multiplatform: module architecture, build and release engineering, and reliability at Flickerwall, Licious, Wish, Alle, Koo and Powerplay.',
        socialDescription: 'I build the platforms mobile teams ship on: architecture, build systems, reliability and release engineering across Android, iOS and React Native.',
    },
    hero: {
        role: 'Senior Mobile Platform Engineer, Bengaluru',
        title: 'I build the platforms mobile teams ship on.',
        lede: 'Over six years across Android, iOS and React Native, I’ve created the module architecture of four production codebases and shipped shared infrastructure in Kotlin, Swift and TypeScript.',
        rank: { value: '#1', text: 'contributor to both the Android and iOS codebases at Licious, where I joined for Android.' },
        resume: 'Read my résumé',
        email: 'Email me',
    },
    profiles: { linkedIn: 'LinkedIn', github: 'GitHub' },
    stack: {
        title: 'The Licious app,',
        subtitle: 'my last full-time role',
        features: 'Product features',
        layers: 'Platform layers I’ve built or run',
        runtimes: 'Runtimes',
        work: { built: 'Built', ran: 'Ran' },
        caption: 'Solid cobalt marks the layers I’ve built or run. Select one to see the work.',
    },
    experience: {
        title: 'Experience',
        intro: 'I was the founding Android engineer at Powerplay and Alle, and I built Flickerwall’s screen player from its first commit. Each role shows the codebase I worked in, and how much of it I built.',
        legend: 'Solid: modules I created or owned. Outlined: the rest.',
        dateSeparator: ' to ',
        stackLabel: 'Built with',
        more: 'The full record, including every role, is in my résumé',
    },
    projects: {
        title: 'Projects',
        intro: 'I build apps and libraries in my own time, mostly to explore the problems I work on by day.',
        apps: 'Apps on Google Play',
        experiments: 'Libraries and experiments',
        more: 'Everything else is on GitHub',
    },
    writing: {
        title: 'Writing',
        intro: 'These deep dives show how the projects are built: the structures, the trade-offs, and what the tests do and don’t establish.',
        outline: 'In this article',
        all: 'All writing',
        feed: 'RSS feed',
    },
    about: {
        title: 'About',
        lead: 'I started as a founding Android engineer. Today I work on the parts other engineers build on: module structure, build and release tooling, the bridge between native code and React Native, and the monitoring that says when something is wrong.',
        text: 'I like leaving a codebase simpler than I found it. At Licious that meant decommissioning six third-party SDKs and deleting a 71-file local-database layer once it was clear nothing in it needed to survive a restart, all while the app kept shipping.',
        educationTitle: 'Education',
        degree: 'B.Tech in Computer Science and Engineering',
        school: 'Jaypee Institute of Information Technology, Noida, 2015 to 2019',
        skills: 'Skills',
    },
    contact: {
        title: 'Get in touch',
        intro: 'Hiring for a mobile platform role, or want to compare notes on mobile architecture? Email is the quickest way to reach me.',
        resume: 'Résumé',
        meta: 'Bengaluru, India. Indian Standard Time, UTC+5:30.',
    },
};
