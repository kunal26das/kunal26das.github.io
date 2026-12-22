import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TimeZone } from '../../../src/domain/model/TimeZone.ts';

describe('TimeZone', () => {
    it('holds the IANA name, the English name and the standard offset, in minutes east of UTC', () => {
        const zone = new TimeZone('Asia/Kolkata', 'Indian Standard Time', '+05:30');
        assert.deepEqual([zone.id, zone.name, zone.offsetMinutes], ['Asia/Kolkata', 'Indian Standard Time', 330]);
        assert.ok(Object.isFrozen(zone));
        assert.equal(new TimeZone('America/St_Johns', 'Newfoundland Standard Time', '-03:30').offsetMinutes, -210);
        assert.equal(new TimeZone('UTC', 'Coordinated Universal Time', '+00:00').offsetMinutes, 0);
        assert.equal(new TimeZone('Pacific/Kiritimati', 'Line Islands Time', '+14:00').offsetMinutes, 840);
    });

    it('writes the offset back as ISO 8601 writes it', () => {
        assert.equal(new TimeZone('Asia/Kolkata', 'Indian Standard Time', '+05:30').utcOffset, '+05:30');
        assert.equal(new TimeZone('America/St_Johns', 'Newfoundland Standard Time', '-03:30').utcOffset, '-03:30');
        assert.equal(new TimeZone('Europe/London', 'Greenwich Mean Time', '+00:00').utcOffset, '+00:00');
    });

    it('rejects a name that is not an IANA zone, a blank English name and an offset outside -12:00 to +14:00', () => {
        for (const id of ['Kolkata', 'asia/kolkata', 'Asia/', 'IST', '', 'Asia Kolkata']) {
            assert.throws(() => new TimeZone(id, 'Indian Standard Time', '+05:30'), { message: /must be an IANA time zone name/ }, id);
        }
        assert.throws(() => new TimeZone('Asia/Kolkata', ' ', '+05:30'), { message: /Time zone "Asia\/Kolkata" name must be non-blank/ });
        for (const offset of ['5:30', '+0530', '+05:60', '+14:30', '-12:30', 'UTC+5:30', '']) {
            assert.throws(() => new TimeZone('Asia/Kolkata', 'Indian Standard Time', offset), { message: /offset must be written as ±hh:mm, from -12:00 to \+14:00/ }, offset);
        }
    });
});
