/**
 * What the local-time island is created from: the city, and its time zone's IANA name, English
 * name and standard offset from UTC as ISO 8601 writes it (+05:30).
 */
export interface LocalTimeInput {
    readonly city: string;
    readonly timeZone: { readonly id: string; readonly name: string; readonly utcOffset: string };
}
