import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { StaticPrivacyNoticeRepository } from '../../../src/adapters/content/StaticPrivacyNoticeRepository.ts';
import { privacyNotice } from '../../../src/adapters/content/record/privacyNotice.ts';
import type { PrivacyNoticeRecord } from '../../../src/adapters/content/schema/PrivacyNoticeRecord.ts';

const body = readFileSync(new URL('../../../src/adapters/content/privacy.html', import.meta.url), 'utf8');

describe('StaticPrivacyNoticeRepository', () => {
    it('maps the privacy notice record and its body file', () => {
        const notice = new StaticPrivacyNoticeRepository(privacyNotice, body).notice();
        assert.deepEqual(
            [notice.title, notice.pageTitle, notice.subtitle, notice.description, notice.socialDescription, notice.updated.iso],
            [privacyNotice.title, privacyNotice.pageTitle, privacyNotice.subtitle, privacyNotice.description, privacyNotice.socialDescription, privacyNotice.updated],
        );
        assert.deepEqual(notice.sections.map(section => [section.id, section.title]), privacyNotice.toc);
        assert.equal(notice.body, body);
    });

    it('names every heading of the body that its contents list', () => {
        for (const [id] of privacyNotice.toc) assert.match(body, new RegExp(`<h2 id="${id}"`), id);
    });

    it('rejects a record that breaks the notice’s rules, naming the record', () => {
        const invalid = (overrides: Partial<PrivacyNoticeRecord>) => () => new StaticPrivacyNoticeRepository({ ...privacyNotice, ...overrides }, body);
        assert.throws(invalid({ updated: '2026-11' }), { name: 'RangeError', message: 'Privacy notice record: The privacy notice\'s update date must be a day, not "2026-11".' });
        assert.throws(invalid({ toc: [] }), /^RangeError: Privacy notice record: Privacy notice sections/);
        assert.throws(invalid({ toc: [['scope', 'One'], ['scope', 'Two']] }), /Privacy notice section ids/);
        assert.throws(invalid({ description: ' ' }), /Privacy notice description/);
        assert.throws(() => new StaticPrivacyNoticeRepository(privacyNotice, ''), /Privacy notice body/);
    });
});
