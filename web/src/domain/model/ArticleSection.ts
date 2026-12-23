import { Guard } from './Guard.ts';

/** A section of an article: the id of its heading in the body and the title its contents list shows. */
export class ArticleSection {
    readonly id: string;
    readonly title: string;

    constructor(id: string, title: string) {
        this.id = Guard.anchor(id, 'Article section id');
        this.title = Guard.text(title, `Article section "${id}" title`);
        Object.freeze(this);
    }
}
