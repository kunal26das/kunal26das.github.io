import { Guard } from './Guard.ts';
import type { TimeZone } from './TimeZone.ts';

/** Who the portfolio belongs to: name, role, contact, profiles and the facts search engines read. */
export class Profile {
    readonly name: string;
    readonly jobTitle: string;
    readonly email: string;
    /** The GitHub profile's address. */
    readonly github: string;
    /** The LinkedIn profile's address. */
    readonly linkedIn: string;
    /** The current employer, or null between roles. */
    readonly employer: string | null;
    /** The university Kunal graduated from. */
    readonly almaMater: string;
    /** The city Kunal works from. */
    readonly locality: string;
    /** ISO 3166-1 alpha-2 code of the country. */
    readonly countryCode: string;
    /** The time zone Kunal works in, which the city's local time is told in. */
    readonly timeZone: TimeZone;
    /** Topics Kunal knows well, in the order structured data lists them. */
    readonly expertise: readonly string[];

    constructor(details: {
        readonly name: string;
        readonly jobTitle: string;
        readonly email: string;
        readonly github: string;
        readonly linkedIn: string;
        readonly employer: string | null;
        readonly almaMater: string;
        readonly locality: string;
        readonly countryCode: string;
        readonly timeZone: TimeZone;
        readonly expertise: readonly string[];
    }) {
        this.name = Guard.text(details.name, 'Profile name');
        this.jobTitle = Guard.text(details.jobTitle, 'Profile job title');
        this.email = Guard.email(details.email, 'Profile email');
        this.github = Guard.webAddress(details.github, 'Profile GitHub address');
        this.linkedIn = Guard.webAddress(details.linkedIn, 'Profile LinkedIn address');
        this.employer = details.employer === null ? null : Guard.text(details.employer, 'Profile employer');
        this.almaMater = Guard.text(details.almaMater, 'Profile university');
        this.locality = Guard.text(details.locality, 'Profile locality');
        if (typeof details.countryCode !== 'string' || !/^[A-Z]{2}$/.test(details.countryCode)) {
            throw new RangeError(`Profile country must be a two-letter ISO country code, not "${details.countryCode}".`);
        }
        this.countryCode = details.countryCode;
        this.timeZone = details.timeZone;
        this.expertise = Guard.textList(details.expertise, 'Profile expertise');
        Object.freeze(this);
    }
}
