import type { PrivacyNoticeRecord } from '../schema/PrivacyNoticeRecord.ts';

// The website privacy notice at /privacy/. Its body is ../privacy.html; the update date is shown on
// the page and in its structured data, so change it with the body.
export const privacyNotice: PrivacyNoticeRecord = {
    title: 'Privacy and storage',
    pageTitle: 'Portfolio privacy and storage',
    subtitle: 'What happens when you read these pages or get in touch',
    description: 'How Kunal Das’s portfolio uses browser storage, GitHub Pages hosting and email contact, and where to find the separate policies for linked apps.',
    socialDescription: 'Browser preferences, hosting, email contact and the separate policies for linked projects.',
    updated: '2026-11-26',
    toc: [
        ['scope', 'Which pages this covers'],
        ['storage', 'Browser preferences'],
        ['hosting', 'Hosting'],
        ['contact', 'Email contact'],
        ['projects', 'Apps and other projects'],
    ],
};
