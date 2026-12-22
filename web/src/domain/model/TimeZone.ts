import { Guard } from './Guard.ts';

/**
 * The time zone Kunal works in: its IANA name (Asia/Kolkata), its English name (Indian Standard
 * Time) and its standard offset from UTC, written as ISO 8601 writes it (+05:30). A page states
 * the offset without a clock, and the local time once one runs. These are facts about where
 * Kunal is, not figures from the résumé.
 */
export class TimeZone {
    private static readonly IANA = /^(?:UTC|[A-Z][A-Za-z_]*(?:\/[A-Z][A-Za-z0-9_+-]*)+)$/;
    private static readonly OFFSET = /^([+-])(\d{2}):(\d{2})$/;
    /** The offsets in use on Earth run from UTC−12:00 to UTC+14:00. */
    private static readonly WESTMOST = -12 * 60;
    private static readonly EASTMOST = 14 * 60;

    /** The IANA time zone name, such as Asia/Kolkata. */
    readonly id: string;
    /** The zone's English name, such as Indian Standard Time. */
    readonly name: string;
    /** Minutes east of UTC: 330 for +05:30. */
    readonly offsetMinutes: number;

    constructor(id: string, name: string, utcOffset: string) {
        if (typeof id !== 'string' || !TimeZone.IANA.test(id)) {
            throw new RangeError(`Time zone id must be an IANA time zone name, such as Asia/Kolkata, not "${id}".`);
        }
        this.id = id;
        this.name = Guard.text(name, `Time zone "${id}" name`);
        const match = typeof utcOffset === 'string' ? TimeZone.OFFSET.exec(utcOffset) : null;
        const minutes = Number(match?.[3]);
        const offset = (match?.[1] === '-' ? -1 : 1) * (Number(match?.[2]) * 60 + minutes);
        if (!Number.isInteger(offset) || minutes > 59 || offset < TimeZone.WESTMOST || offset > TimeZone.EASTMOST) {
            throw new RangeError(`Time zone "${id}" offset must be written as ±hh:mm, from -12:00 to +14:00, not "${utcOffset}".`);
        }
        this.offsetMinutes = offset;
        Object.freeze(this);
    }

    /** The offset as ISO 8601 writes it, as the zone was given: +05:30. */
    get utcOffset(): string {
        const minutes = Math.abs(this.offsetMinutes);
        const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
        return `${this.offsetMinutes < 0 ? '-' : '+'}${hours}:${String(minutes % 60).padStart(2, '0')}`;
    }
}
