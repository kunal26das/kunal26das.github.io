import { Guard } from './Guard.ts';

/** A section of a notice, such as the website privacy notice: the id of its heading in the body and the title its contents list shows. */
export class NoticeSection {
    readonly id: string;
    readonly title: string;

    constructor(id: string, title: string) {
        this.id = Guard.anchor(id, 'Notice section id');
        this.title = Guard.text(title, `Notice section "${id}" title`);
        Object.freeze(this);
    }
}
