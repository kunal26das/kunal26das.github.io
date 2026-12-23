import type { Figure } from './Figure.ts';

/**
 * Finds the figures in a text: numbers with or without thousands separators, decimals, version
 * strings (two or more dots), percentages, ranks such as "#1" and the number words zero to
 * ninety-nine. Digits inside identifiers ("id1052440342", "kunal26das", "Media3") and hexadecimal
 * hashes are not figures, nor are clock times and time zones ("10:30", "UTC+5:30"), which say
 * nothing about experience; a unit written straight after a number ("11pm", "16KB") is allowed.
 */
export class FigureReader {
    private static readonly DIGITS = new RegExp([
        // Not figures: a time zone offset or a clock time.
        String.raw`((?:UTC|GMT)\s?[+−-]\s?\d{1,2}(?::\d{2})?|(?<![\p{L}\p{N}_.,#:])\d{1,2}:\d{2}(?::\d{2})?(?![\p{N}]))`,
        // Not inside a word, an identifier or a longer number.
        String.raw`|(?<![\p{L}\p{N}_.,#])(?:`,
        // A version: 0.72.3 or v8.37.0.
        String.raw`v?(\d+(?:\.\d+){2,})(?![\p{N}]|\.\d)`,
        // A number, with thousands separated by commas or thin spaces, or a decimal, perhaps a percentage.
        String.raw`|(\d{1,3}(?:[,  ]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(?![\p{N}]|[.,  ]\d)(\s?(?:%|per\s?cent(?![\p{L}])))?`,
        // A rank: #1.
        String.raw`)|#\s?(\d+)(?![\p{N}])`,
    ].join(''), 'gu');
    private static readonly UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
        'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'] as const;
    private static readonly TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'] as const;
    private static readonly WORDS = new RegExp(
        String.raw`\b(?:(${FigureReader.TENS.slice(2).join('|')})(?:[-‐‑\s](${FigureReader.UNITS.slice(1, 10).join('|')}))?|(${FigureReader.UNITS.join('|')}))\b`,
        'giu',
    );
    /** A run of letters and digits that is a hexadecimal hash, such as a commit, rather than a figure. */
    private static readonly HASH = /^(?=[0-9a-f]*[a-f])(?=[0-9a-f]*[0-9])[0-9a-f]{7,}$/i;

    /** The figures in the text, in the order they appear. */
    read(text: string): Figure[] {
        const found: { readonly index: number; readonly figure: Figure }[] = [];
        for (const match of text.matchAll(FigureReader.DIGITS)) {
            const [whole, notFigure, version, number, percent, rank] = match;
            const index = match.index;
            if (notFigure !== undefined || FigureReader.isHash(text, index, whole.length)) continue;
            let value: string;
            if (version !== undefined) value = version;
            else if (rank !== undefined) value = `#${Number(rank)}`;
            else value = `${FigureReader.number(number ?? '')}${percent === undefined ? '' : '%'}`;
            found.push({ index, figure: { text: whole, value } });
        }
        for (const match of text.matchAll(FigureReader.WORDS)) {
            const [whole, tens, unit, small] = match;
            const value = small !== undefined
                ? FigureReader.UNITS.indexOf(small.toLowerCase() as typeof FigureReader.UNITS[number])
                : FigureReader.TENS.indexOf((tens ?? '').toLowerCase() as typeof FigureReader.TENS[number]) * 10
                    + (unit === undefined ? 0 : FigureReader.UNITS.indexOf(unit.toLowerCase() as typeof FigureReader.UNITS[number]));
            found.push({ index: match.index, figure: { text: whole, value: String(value) } });
        }
        return found.sort((a, b) => a.index - b.index).map(entry => entry.figure);
    }

    /** The values of the figures in the text. */
    values(text: string): Set<string> {
        return new Set(this.read(text).map(figure => figure.value));
    }

    /** A number without its separators or leading zeros: "1,679" is 1679 and "03" is 3. */
    private static number(digits: string): string {
        const plain = digits.replace(/[,  ]/g, '');
        return plain.includes('.') ? plain.replace(/^0+(?=\d)/, '') : String(BigInt(plain));
    }

    /** Whether the match is part of a longer run of letters and digits that is a hexadecimal hash. */
    private static isHash(text: string, index: number, length: number): boolean {
        let end = index + length;
        while (end < text.length && /[A-Za-z0-9]/.test(text.charAt(end))) end++;
        return FigureReader.HASH.test(text.slice(index, end));
    }
}
