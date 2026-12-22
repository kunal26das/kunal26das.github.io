import type { CalendarDate } from './CalendarDate.ts';

/** The span of a role: a start date and an end date, or no end while the role continues. */
export class Period {
    readonly start: CalendarDate;
    /** Null while the period is ongoing. */
    readonly end: CalendarDate | null;

    constructor(start: CalendarDate, end: CalendarDate | null = null) {
        if (end !== null && end.endsBefore(start)) {
            throw new RangeError(`A period cannot end (${end.iso}) before it starts (${start.iso}).`);
        }
        this.start = start;
        this.end = end;
        Object.freeze(this);
    }

    /** Chronological order: by start date, then by end date, with an ongoing period ending last. */
    compareTo(other: Period): number {
        const byStart = this.start.compareTo(other.start);
        if (byStart !== 0) return byStart;
        if (this.end === null || other.end === null) return Number(this.end === null) - Number(other.end === null);
        return this.end.compareTo(other.end);
    }
}
