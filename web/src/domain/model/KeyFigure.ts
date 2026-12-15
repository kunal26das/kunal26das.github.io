import { Guard } from './Guard.ts';

/**
 * A figure from the résumé as the homepage states it: the figure as the page writes it ("1,679",
 * "100%", "2 weeks"), the words that read on from it ("files in the monolith I decomposed into
 * focused libraries…"), and an optional short label shown above it. The figure carries a digit, and
 * its words end a sentence, never on a colon or a comma, so the two read as one complete statement.
 */
export class KeyFigure {
    private static readonly DIGIT = /\d/;
    private static readonly OPEN_ENDING = /[:;,–—-]\s*$/;

    readonly value: string;
    readonly text: string;
    /** A short label above the figure, such as "First release", or null for none. */
    readonly label: string | null;

    constructor(value: string, text: string, label: string | null = null) {
        this.value = Guard.text(value, 'Figure');
        const field = `Figure "${value}"`;
        if (!KeyFigure.DIGIT.test(value)) throw new RangeError(`${field} must contain a digit: a figure is a number from the résumé.`);
        this.text = Guard.text(text, `${field} text`);
        if (KeyFigure.OPEN_ENDING.test(text)) {
            throw new RangeError(`${field} text "${text}" ends mid-sentence; the words after a figure must finish their sentence.`);
        }
        this.label = Guard.optionalText(label, `${field} label`);
        Object.freeze(this);
    }
}
