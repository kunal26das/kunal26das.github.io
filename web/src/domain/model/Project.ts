import { Guard } from './Guard.ts';
import type { Link } from './Link.ts';
import type { Screenshot } from './Screenshot.ts';

/**
 * Something Kunal built in his own time: an app with an id, icon, technologies and screenshots, or
 * a library or experiment described by its name alone. Either way it has a description and at
 * least one link.
 */
export class Project {
    /** The project's anchor on the page, or null when it has none. */
    readonly id: string | null;
    readonly name: string;
    /** A root-relative path to the project's icon, or null when it has none. */
    readonly icon: string | null;
    /** The technologies it is built with, or null when not stated. */
    readonly builtWith: string | null;
    readonly description: string;
    readonly links: readonly Link[];
    /** Screens of the app, in the order they are shown; empty when there are none. */
    readonly screens: readonly Screenshot[];

    constructor(details: {
        readonly id?: string | null;
        readonly name: string;
        readonly icon?: string | null;
        readonly builtWith?: string | null;
        readonly description: string;
        readonly links: readonly Link[];
        readonly screens?: readonly Screenshot[];
    }) {
        this.name = Guard.text(details.name, 'Project name');
        const field = `Project "${details.name}"`;
        this.id = details.id === undefined || details.id === null ? null : Guard.anchor(details.id, `${field} id`);
        this.icon = details.icon === undefined || details.icon === null ? null : Guard.sitePath(details.icon, `${field} icon`);
        this.builtWith = Guard.optionalText(details.builtWith, `${field} technologies`);
        this.description = Guard.text(details.description, `${field} description`);
        this.links = Guard.nonEmptyList(details.links, `${field} links`);
        this.screens = Guard.list(details.screens ?? [], `${field} screenshots`);
        Guard.distinct(this.screens.map(screen => screen.image), `${field} screenshots`);
        Object.freeze(this);
    }
}
