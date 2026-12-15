import { Guard } from './Guard.ts';

/** A screenshot of an app: where the image is on this site, and what it shows, for its text alternative. */
export class Screenshot {
    /** A root-relative path to the image, such as /assets/images/projects/bounty-home.webp. */
    readonly image: string;
    /** What the screen shows, as a sentence for people who cannot see it. */
    readonly description: string;

    constructor(image: string, description: string) {
        this.image = Guard.sitePath(image, 'Screenshot image');
        this.description = Guard.text(description, `Screenshot "${image}" description`);
        Object.freeze(this);
    }
}
