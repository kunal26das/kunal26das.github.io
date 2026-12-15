import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GetPrivacyNotice } from '../../../src/application/usecase/GetPrivacyNotice.ts';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { NoticeSection } from '../../../src/domain/model/NoticeSection.ts';
import { PrivacyNotice } from '../../../src/domain/model/PrivacyNotice.ts';

describe('GetPrivacyNotice', () => {
    it('gives the notice its repository holds', () => {
        const notice = new PrivacyNotice({
            title: 'Privacy',
            pageTitle: 'Site privacy',
            subtitle: 'What is kept',
            description: 'How the site keeps preferences.',
            socialDescription: 'Preferences.',
            updated: CalendarDate.parse('2026-11-26'),
            sections: [new NoticeSection('storage', 'Storage')],
            body: '<h2 id="storage">Storage</h2>',
        });
        assert.equal(new GetPrivacyNotice({ notice: () => notice }).execute(), notice);
    });
});
