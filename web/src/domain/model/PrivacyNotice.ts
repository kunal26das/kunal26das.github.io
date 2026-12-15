import { Guard } from './Guard.ts';
import type { CalendarDate } from './CalendarDate.ts';
import type { NoticeSection } from './NoticeSection.ts';

/**
 * The website's privacy notice: what it is called, how search results and previews describe it,
 * the day it last changed, its sections and its body. It states the day it was updated, so a
 * notice dated only to the month or year is rejected.
 */
export class PrivacyNotice {
    /** The heading the page shows. */
    readonly title: string;
    /** The fuller name used for the document title and structured data. */
    readonly pageTitle: string;
    readonly subtitle: string;
    /** The description for search results. */
    readonly description: string;
    /** The description for social previews. */
    readonly socialDescription: string;
    /** The day the notice last changed. */
    readonly updated: CalendarDate;
    /** The sections its contents list names, in reading order. */
    readonly sections: readonly NoticeSection[];
    /** The notice body as HTML, rendered as is. */
    readonly body: string;

    constructor(details: {
        readonly title: string;
        readonly pageTitle: string;
        readonly subtitle: string;
        readonly description: string;
        readonly socialDescription: string;
        readonly updated: CalendarDate;
        readonly sections: readonly NoticeSection[];
        readonly body: string;
    }) {
        this.title = Guard.text(details.title, 'Privacy notice title');
        this.pageTitle = Guard.text(details.pageTitle, 'Privacy notice page title');
        this.subtitle = Guard.text(details.subtitle, 'Privacy notice subtitle');
        this.description = Guard.text(details.description, 'Privacy notice description');
        this.socialDescription = Guard.text(details.socialDescription, 'Privacy notice social description');
        if (details.updated.precision !== 'day') {
            throw new RangeError(`The privacy notice's update date must be a day, not "${details.updated.iso}".`);
        }
        this.updated = details.updated;
        this.sections = Guard.nonEmptyList(details.sections, 'Privacy notice sections');
        Guard.distinct(this.sections.map(section => section.id), 'Privacy notice section ids');
        this.body = Guard.text(details.body, 'Privacy notice body');
        Object.freeze(this);
    }
}
