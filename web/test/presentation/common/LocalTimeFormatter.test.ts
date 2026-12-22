import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TimeZone } from '../../../src/domain/model/TimeZone.ts';
import { LocalTimeFormatter } from '../../../src/presentation/common/LocalTimeFormatter.ts';

describe('LocalTimeFormatter', () => {
    const formatter = new LocalTimeFormatter();
    const kolkata = new TimeZone('Asia/Kolkata', 'Indian Standard Time', '+05:30');
    /** 17:34 UTC on 27 November 2026: 23:04 in Bengaluru. */
    const evening = Date.UTC(2026, 10, 27, 17, 34, 12);

    it('writes the local time in the zone on a 24-hour clock', () => {
        assert.equal(formatter.time(evening, kolkata), '23:04');
        assert.equal(formatter.time(Date.UTC(2026, 10, 27, 18, 31), kolkata), '00:01', 'the day turns over at midnight, with two-digit hours');
        assert.equal(formatter.time(Date.UTC(2026, 10, 27, 3, 35), kolkata), '09:05');
    });

    it('follows the zone’s own rules where the runtime knows the zone, daylight saving included', () => {
        const london = new TimeZone('Europe/London', 'Greenwich Mean Time', '+00:00');
        assert.equal(formatter.time(Date.UTC(2026, 0, 15, 12, 0), london), '12:00');
        assert.equal(formatter.time(Date.UTC(2026, 6, 15, 12, 0), london), '13:00', 'British Summer Time is an hour ahead of the standard offset');
    });

    it('falls back to the standard offset for a zone the runtime does not know', () => {
        const unknown = new TimeZone('Mars/Jezero_Crater', 'Jezero Time', '+05:30');
        assert.equal(formatter.time(evening, unknown), '23:04');
    });

    it('writes the offset from UTC as people write it', () => {
        assert.equal(formatter.offset(kolkata), 'UTC+5:30');
        assert.equal(formatter.offset(new TimeZone('America/St_Johns', 'Newfoundland Standard Time', '-03:30')), 'UTC-3:30');
        assert.equal(formatter.offset(new TimeZone('Europe/Berlin', 'Central European Time', '+01:00')), 'UTC+1');
        assert.equal(formatter.offset(new TimeZone('Pacific/Kiritimati', 'Line Islands Time', '+14:00')), 'UTC+14');
        assert.equal(formatter.offset(new TimeZone('UTC', 'Coordinated Universal Time', '+00:00')), 'UTC');
    });
});
