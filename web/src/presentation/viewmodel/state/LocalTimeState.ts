/**
 * The city tile: the city, its time zone's offset from UTC until a clock runs and its local time
 * after, and the zone's name, followed by the offset once the time takes the offset's place.
 */
export interface LocalTimeState {
    readonly city: string;
    /** The local time on a 24-hour clock, once a clock runs; undefined before. */
    readonly time: string | undefined;
    /** The zone's offset from UTC, such as "UTC+5:30", shown in the time's place until the clock runs. */
    readonly offset: string;
    /** The width in ems of whichever of the two the figure shows, for --fit. */
    readonly fit: number;
    /** The zone's name, and once the time shows, its offset too. */
    readonly note: string;
}
