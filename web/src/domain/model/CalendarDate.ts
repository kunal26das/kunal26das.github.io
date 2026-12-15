/**
 * A calendar date known to the year (2022), the month (2024-04) or the day (2026-09-09).
 * Value object: two dates are equal when they name the same span, and they order by the days they
 * cover. It never formats itself for display; that belongs to the presentation's DateFormatter.
 */
export class CalendarDate {
    private static readonly ISO = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
    private static readonly DAY_MS = 86_400_000;

    readonly year: number;
    /** 1 to 12, or null when only the year is known. */
    readonly month: number | null;
    /** 1 to 31, or null when only the year or month is known. */
    readonly day: number | null;

    private constructor(year: number, month: number | null, day: number | null) {
        this.year = year;
        this.month = month;
        this.day = day;
        Object.freeze(this);
    }

    /** Reads an ISO 8601 calendar date in the form YYYY, YYYY-MM or YYYY-MM-DD. */
    static parse(iso: string): CalendarDate {
        const match = typeof iso === 'string' ? CalendarDate.ISO.exec(iso) : null;
        if (!match) throw new RangeError(`"${iso}" is not a date in the form YYYY, YYYY-MM or YYYY-MM-DD.`);
        const [, year, month, day] = match;
        return CalendarDate.of(Number(year), month === undefined ? null : Number(month), day === undefined ? null : Number(day));
    }

    /** A date from its parts; leave out the day, or the month and day, for a coarser date. */
    static of(year: number, month: number | null = null, day: number | null = null): CalendarDate {
        if (!Number.isInteger(year) || year < 1000 || year > 9999) {
            throw new RangeError(`${year} is not a four-digit year.`);
        }
        if (month === null) {
            if (day !== null) throw new RangeError(`A date with a day needs a month (year ${year}, day ${day}).`);
            return new CalendarDate(year, null, null);
        }
        if (!Number.isInteger(month) || month < 1 || month > 12) {
            throw new RangeError(`Month ${month} of ${year} is not between 1 and 12.`);
        }
        if (day !== null && (!Number.isInteger(day) || day < 1 || day > CalendarDate.daysInMonth(year, month))) {
            throw new RangeError(`Day ${day} does not exist in month ${month} of ${year}.`);
        }
        return new CalendarDate(year, month, day);
    }

    /** How much of the date is known. */
    get precision(): 'year' | 'month' | 'day' {
        if (this.day !== null) return 'day';
        return this.month === null ? 'year' : 'month';
    }

    /** The ISO 8601 form the date was written in, as used by datetime attributes and structured data. */
    get iso(): string {
        const parts = [String(this.year)];
        if (this.month !== null) parts.push(String(this.month).padStart(2, '0'));
        if (this.day !== null) parts.push(String(this.day).padStart(2, '0'));
        return parts.join('-');
    }

    /**
     * Chronological order: by the first day each date covers, then by the last, so a day comes
     * before its month and a month before its year. Returns a negative number, zero or a positive number.
     */
    compareTo(other: CalendarDate): number {
        return Math.sign(this.firstDay() - other.firstDay()) || Math.sign(this.lastDay() - other.lastDay());
    }

    /** True when every day this date covers comes before every day the other covers. */
    endsBefore(other: CalendarDate): boolean {
        return this.lastDay() < other.firstDay();
    }

    /** The same date known only as precisely as asked: 2026-07-20 to the month is 2026-07. Never more precise. */
    truncated(precision: 'year' | 'month' | 'day'): CalendarDate {
        if (precision === 'year') return CalendarDate.of(this.year);
        if (precision === 'month' && this.month !== null) return CalendarDate.of(this.year, this.month);
        return this;
    }

    /** Milliseconds since the epoch at midnight UTC on the first day the date covers. */
    private firstDay(): number {
        return Date.UTC(this.year, (this.month ?? 1) - 1, this.day ?? 1);
    }

    /** Milliseconds since the epoch at midnight UTC on the last day the date covers. */
    private lastDay(): number {
        if (this.day !== null) return this.firstDay();
        if (this.month !== null) return Date.UTC(this.year, this.month, 1) - CalendarDate.DAY_MS;
        return Date.UTC(this.year + 1, 0, 1) - CalendarDate.DAY_MS;
    }

    private static daysInMonth(year: number, month: number): number {
        return new Date(Date.UTC(year, month, 0)).getUTCDate();
    }
}
