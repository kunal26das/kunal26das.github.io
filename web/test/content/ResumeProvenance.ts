import type { FigureReader } from './FigureReader.ts';
import type { HomepageFigure } from './HomepageFigure.ts';
import type { ResumeDefaultView } from './ResumeDefaultView.ts';

/**
 * Checks homepage figures against the résumé's default view. A figure is found when the passage it
 * is scoped to (one company's, or the whole view) states the same value, in digits or in words; a
 * role's period is found when that company's passages give the same start and end.
 */
export class ResumeProvenance {
    static readonly SOURCE = 'projects/resume/src/resume.html';

    private readonly resume: ResumeDefaultView;
    private readonly reader: FigureReader;
    private readonly values: Map<string, ReadonlySet<string>>;

    constructor(resume: ResumeDefaultView, reader: FigureReader) {
        this.resume = resume;
        this.reader = reader;
        this.values = new Map();
        Object.freeze(this);
    }

    /** A message for each figure that the résumé's default view does not state, naming the figure and its source. */
    missing(figures: readonly HomepageFigure[]): string[] {
        return figures.flatMap(figure => {
            const text = figure.scope === null ? this.resume.text() : this.resume.textOf(figure.scope);
            if (text === null) {
                return [`${figure.source} is about "${figure.scope}", but no passage of the résumé’s default view is marked data-org="${figure.scope}" (${ResumeProvenance.SOURCE}).`];
            }
            const found = figure.pattern === null ? this.valuesOf(figure.scope ?? '', text).has(figure.value ?? '') : figure.pattern.test(text);
            if (found) return [];
            const where = figure.scope === null ? 'the résumé’s default view' : `what the résumé’s default view says about ${figure.scope}`;
            return [`"${figure.text}" in ${figure.source} is not in ${where} (${ResumeProvenance.SOURCE}): ${ResumeProvenance.excerpt(figure.context, figure.text)}`];
        });
    }

    private valuesOf(key: string, text: string): ReadonlySet<string> {
        let values = this.values.get(key);
        if (values === undefined) {
            values = this.reader.values(text);
            this.values.set(key, values);
        }
        return values;
    }

    /** The context on one line, cut to about 160 characters around the figure. */
    private static excerpt(context: string, figure: string): string {
        const line = context.replace(/\s+/g, ' ').trim();
        if (line.length <= 160) return `“${line}”`;
        const at = Math.max(0, line.indexOf(figure) - 70);
        return `“${at > 0 ? '…' : ''}${line.slice(at, at + 150)}${at + 150 < line.length ? '…' : ''}”`;
    }
}
