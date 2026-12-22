import type { TimeZone } from '../../domain/model/TimeZone.ts';

/**
 * Writes a time zone's local time and offset for display: the time on a 24-hour clock ("23:04"),
 * and the offset from UTC as people write it ("UTC+5:30", "UTC-3", "UTC"). The time follows the
 * zone's rules in the Intl time zone database, daylight saving included; where the runtime does
 * not know the zone, it is the time at the zone's standard offset. It never reads the clock: the
 * time to write is given.
 */
export class LocalTimeFormatter {
    private static readonly MINUTE = 60_000;
    private readonly formats = new Map<string, Intl.DateTimeFormat | null>();

    /** The local time at the instant (milliseconds since the Unix epoch), such as "23:04". */
    time(instant: number, zone: TimeZone): string {
        const format = this.formatOf(zone.id);
        if (format !== null) {
            try {
                return format.format(instant);
            } catch {
                // Fall back to the standard offset below.
            }
        }
        const local = new Date(instant + zone.offsetMinutes * LocalTimeFormatter.MINUTE);
        return `${LocalTimeFormatter.twoDigits(local.getUTCHours())}:${LocalTimeFormatter.twoDigits(local.getUTCMinutes())}`;
    }

    /** The zone's standard offset from UTC: "UTC+5:30", "UTC-3", or "UTC" for none. */
    offset(zone: TimeZone): string {
        const total = zone.offsetMinutes;
        if (total === 0) return 'UTC';
        const minutes = Math.abs(total) % 60;
        const hours = Math.floor(Math.abs(total) / 60);
        return `UTC${total < 0 ? '-' : '+'}${hours}${minutes === 0 ? '' : `:${LocalTimeFormatter.twoDigits(minutes)}`}`;
    }

    /** A 24-hour format for the zone, made once per zone, or null where the runtime does not know the zone. */
    private formatOf(id: string): Intl.DateTimeFormat | null {
        if (!this.formats.has(id)) {
            try {
                this.formats.set(id, new Intl.DateTimeFormat('en-GB', { timeZone: id, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
            } catch {
                this.formats.set(id, null);
            }
        }
        return this.formats.get(id) ?? null;
    }

    private static twoDigits(value: number): string {
        return String(value).padStart(2, '0');
    }
}
