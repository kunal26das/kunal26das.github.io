import { Guard } from './Guard.ts';

/** A labelled destination: a path on this site, an in-page anchor, a web address or an email address. */
export class Link {
    readonly label: string;
    readonly href: string;

    constructor(label: string, href: string) {
        this.label = Guard.text(label, 'Link label');
        this.href = Guard.href(href, `Link "${label}"`);
        Object.freeze(this);
    }
}
