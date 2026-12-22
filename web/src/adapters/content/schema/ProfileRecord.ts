/** The profile record (record/profile.ts): who Kunal is, and the facts structured data states about him. */
export interface ProfileRecord {
    readonly name: string;
    readonly jobTitle: string;
    readonly email: string;
    /** Full address of the GitHub profile. */
    readonly github: string;
    /** Full address of the LinkedIn profile. */
    readonly linkedIn: string;
    /** The current employer, or null between roles. */
    readonly employer: string | null;
    readonly almaMater: string;
    readonly locality: string;
    /** Two-letter ISO country code. */
    readonly countryCode: string;
    /**
     * The time zone Kunal works in: its IANA name (Asia/Kolkata), English name and standard
     * offset from UTC as ISO 8601 writes it (+05:30). Not a résumé figure.
     */
    readonly timeZone: { readonly id: string; readonly name: string; readonly utcOffset: string };
    readonly expertise: readonly string[];
}
