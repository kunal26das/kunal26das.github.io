import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { NoticeSection } from '../../../src/domain/model/NoticeSection.ts';
import { PrivacyNotice } from '../../../src/domain/model/PrivacyNotice.ts';

const details = (overrides: Partial<ConstructorParameters<typeof PrivacyNotice>[0]> = {}): ConstructorParameters<typeof PrivacyNotice>[0] => ({
    title: 'Privacy and storage',
    pageTitle: 'Portfolio privacy and storage',
    subtitle: 'What happens when you read these pages',
    description: 'How the portfolio uses browser storage.',
    socialDescription: 'Browser preferences and hosting.',
    updated: CalendarDate.parse('2026-11-26'),
    sections: [new NoticeSection('scope', 'Which pages this covers'), new NoticeSection('storage', 'Browser preferences')],
    body: '<h2 id="scope">Which pages this covers</h2>',
    ...overrides,
});

describe('PrivacyNotice', () => {
    it('holds its titles, descriptions, update day, sections and body', () => {
        const notice = new PrivacyNotice(details());
        assert.deepEqual([notice.title, notice.pageTitle, notice.updated.iso], ['Privacy and storage', 'Portfolio privacy and storage', '2026-11-26']);
        assert.deepEqual(notice.sections.map(section => section.id), ['scope', 'storage']);
        assert.ok(Object.isFrozen(notice));
    });

    it('needs the day it was updated, not only the month or year', () => {
        assert.throws(() => new PrivacyNotice(details({ updated: CalendarDate.parse('2026-11') })), {
            name: 'RangeError',
            message: 'The privacy notice\'s update date must be a day, not "2026-11".',
        });
        assert.throws(() => new PrivacyNotice(details({ updated: CalendarDate.parse('2026') })), RangeError);
    });

    it('rejects missing or repeated sections and blank text', () => {
        assert.throws(() => new PrivacyNotice(details({ sections: [] })), /Privacy notice sections/);
        assert.throws(() => new PrivacyNotice(details({ sections: [new NoticeSection('scope', 'A'), new NoticeSection('scope', 'B')] })), /Privacy notice section ids/);
        for (const field of ['title', 'pageTitle', 'subtitle', 'description', 'socialDescription', 'body'] as const) {
            assert.throws(() => new PrivacyNotice(details({ [field]: ' ' })), RangeError, field);
        }
    });
});
