import type { CalendarDate } from '../../domain/model/CalendarDate.ts';

/**
 * Writes dates for display, in British order and with English month names, to whatever precision
 * the date is known: "9 September 2026", "September 2026" or "2026" in full, and "9 Sep 2026",
 * "Sep 2026" or "2026" abbreviated. It never reads the clock or the visitor's locale, so the build
 * renders the same text everywhere.
 */
export class DateFormatter {
    private static readonly MONTHS = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ] as const;
    /** What an ongoing period shows in place of its end date. */
    static readonly PRESENT = 'present';

    /** "9 September 2026", "September 2026" or "2026". */
    full(date: CalendarDate): string {
        return this.format(date, month => month);
    }

    /** "9 Sep 2026", "Sep 2026" or "2026": the month cut to its first three letters. */
    abbreviated(date: CalendarDate): string {
        return this.format(date, month => month.slice(0, 3));
    }

    /** The end of a period, abbreviated, or "present" while the period continues. */
    periodEnd(end: CalendarDate | null): string {
        return end === null ? DateFormatter.PRESENT : this.abbreviated(end);
    }

    private format(date: CalendarDate, monthName: (month: string) => string): string {
        if (date.month === null) return String(date.year);
        const month = monthName(DateFormatter.MONTHS[date.month - 1] ?? '');
        return date.day === null ? `${month} ${date.year}` : `${date.day} ${month} ${date.year}`;
    }
}
