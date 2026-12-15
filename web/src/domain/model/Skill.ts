import { Guard } from './Guard.ts';

/** An area of skill and the tools or techniques it covers. */
export class Skill {
    readonly area: string;
    readonly detail: string;

    constructor(area: string, detail: string) {
        this.area = Guard.text(area, 'Skill area');
        this.detail = Guard.text(detail, `Skill "${area}" detail`);
        Object.freeze(this);
    }
}
