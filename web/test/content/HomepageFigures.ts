import type { PlatformStackRecord } from '../../src/adapters/content/schema/PlatformStackRecord.ts';
import type { ProjectRecord } from '../../src/adapters/content/schema/ProjectRecord.ts';
import type { RoleRecord } from '../../src/adapters/content/schema/RoleRecord.ts';
import { CalendarDate } from '../../src/domain/model/CalendarDate.ts';
import { DateFormatter } from '../../src/presentation/common/DateFormatter.ts';
import type { SourceText } from '../architecture/SourceText.ts';
import type { FigureReader } from './FigureReader.ts';
import type { HomepageFigure } from './HomepageFigure.ts';

/**
 * The figures the homepage states, from its sources: the experience, platform-stack, project,
 * skill and page-copy records, what the homepage's view model and metadata render from them, and
 * any text written into its views. Fields that hold identifiers or addresses (id, href,
 * icon) are skipped, so the digits of "id1052440342" or "multidex-icon-180.png" are not figures.
 * A role's start and end make one figure, its period, which the résumé writes as "Apr 2024 — Present".
 *
 * Each role's figures must appear in what the résumé says about that company (its data-org), and
 * each platform layer's in what it says about the company whose experience group the layer points
 * to. Project, skill and copy records, and what the homepage renders, are checked against the whole
 * default view.
 */
export class HomepageFigures {
    static readonly SKIPPED_FIELDS: ReadonlySet<string> = new Set(['id', 'href', 'icon']);
    /**
     * Fields of the rendered view state and metadata that hold nothing a visitor reads as a figure:
     * addresses and ids, machine-readable dates, grid geometry, island input, colours and scripts.
     */
    static readonly NOT_COPY: ReadonlySet<string> = new Set([
        'href', 'id', 'key', 'icon', 'iso', 'titleId', 'viewBox', 'className', 'cellRadius', 'grid', 'legendGrid', 'header',
        'canonical', 'image', 'themeColors', 'themeBootScript', 'jsonLd', 'feedHref', 'type', 'robots', 'publishedTime',
    ]);
    /**
     * Parts of the rendered homepage whose figures are not résumé figures: the articles (their dates
     * and reading times come from the article records) and the footer (the year the site is built in).
     */
    static readonly NOT_RESUME: ReadonlySet<string> = new Set(['articles', 'footer']);
    private static readonly MONTHS = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ] as const;

    private readonly reader: FigureReader;
    private readonly dates: DateFormatter;

    constructor(reader: FigureReader) {
        this.reader = reader;
        this.dates = new DateFormatter();
        Object.freeze(this);
    }

    /** Each role's period and the figures of its other fields, scoped to that company. */
    experience(records: readonly RoleRecord[]): HomepageFigure[] {
        return records.flatMap((record, index) => {
            const source = `experience[${index}] ("${record.id}")`;
            const { start, end, ...fields } = record;
            return [this.period(`${source}.start/end`, start, end, record.id), ...this.fields(fields, source, record.id)];
        });
    }

    /** The stack's figures; each layer is scoped to the company whose experience group it points to. */
    platformStack(record: PlatformStackRecord, roles: readonly RoleRecord[]): HomepageFigure[] {
        const owners = record.layers.map(layer => roles.find(role => (role.groups ?? []).some(group => group.id === layer.id))?.id ?? null);
        const first = owners[0] ?? null;
        const company = owners.every(owner => owner === first) ? first : null;
        return [
            ...this.fields({ features: record.features, runtimes: record.runtimes }, 'platformStack', company),
            ...record.layers.flatMap((layer, index) => this.fields(layer, `platformStack.layers[${index}]`, owners[index] ?? null)),
        ];
    }

    /** The figures of the app or experiment records, named for the record list. */
    projects(list: string, records: readonly ProjectRecord[]): HomepageFigure[] {
        return records.flatMap((record, index) => this.fields(record, `${list}[${index}] ("${record.name}")`, null));
    }

    /** The figures of any other record the homepage shows, such as the skills or the page's copy, named for the record. */
    record(name: string, record: unknown): HomepageFigure[] {
        return this.fields(record, name, null);
    }

    /** The figures in a view's own text (JSX text, string children and copy attributes), each named by its file and line. */
    copy(file: string, texts: readonly SourceText[]): HomepageFigure[] {
        return texts.flatMap(text => this.figures(text.text, `${file}:${text.line}`, null));
    }

    /**
     * The figures in what the homepage renders (its view state or its metadata), checked against the
     * whole default view, without the parts whose figures are not the résumé's (NOT_RESUME).
     */
    rendered(value: unknown, path: string): HomepageFigure[] {
        if (typeof value === 'string') return this.figures(value, path, null);
        if (Array.isArray(value)) return value.flatMap((item: unknown, index) => this.rendered(item, `${path}[${index}]`));
        if (value !== null && typeof value === 'object') {
            return Object.entries(value)
                .filter(([key]) => !HomepageFigures.NOT_COPY.has(key) && !HomepageFigures.NOT_RESUME.has(key))
                .flatMap(([key, item]) => this.rendered(item, `${path}.${key}`));
        }
        return [];
    }

    private fields(value: unknown, path: string, scope: string | null): HomepageFigure[] {
        if (typeof value === 'string') return this.figures(value, path, scope);
        if (typeof value === 'number') return this.figures(String(value), path, scope).map(figure => ({ ...figure, context: `${path} = ${value}` }));
        if (Array.isArray(value)) return value.flatMap((item: unknown, index) => this.fields(item, `${path}[${index}]`, scope));
        if (value !== null && typeof value === 'object') {
            return Object.entries(value)
                .filter(([key]) => !HomepageFigures.SKIPPED_FIELDS.has(key))
                .flatMap(([key, item]) => this.fields(item, `${path}.${key}`, scope));
        }
        return [];
    }

    private figures(text: string, source: string, scope: string | null): HomepageFigure[] {
        return this.reader.read(text).map(figure => ({ text: figure.text, value: figure.value, pattern: null, source, context: text, scope }));
    }

    /** A role's period, matched however the résumé dashes it: "Apr 2024 — Present", "2022 – 2023" or "2020 to 2022". */
    private period(source: string, start: string, end: string | null, scope: string): HomepageFigure {
        const from = CalendarDate.parse(start);
        const to = end === null ? null : CalendarDate.parse(end);
        const until = to === null ? '(?:present|now|today)' : HomepageFigures.datePattern(to);
        return {
            text: `${this.dates.abbreviated(from)} – ${this.dates.periodEnd(to)}`,
            value: null,
            pattern: new RegExp(String.raw`(?<![\p{L}\p{N}])${HomepageFigures.datePattern(from)}\s*(?:[-‐‑–—]+|to)\s*${until}(?![\p{L}\p{N}])`, 'iu'),
            source,
            context: `start ${start}, end ${end ?? 'null (the current role)'}`,
            scope,
        };
    }

    /** "2022", "Apr(il)? 2024" or "9 Sep(tember)? 2026", as a pattern. */
    private static datePattern(date: CalendarDate): string {
        const name = date.month === null ? null : HomepageFigures.MONTHS[date.month - 1] ?? null;
        const month = name === null ? '' : String.raw`${name.slice(0, 3)}(?:${name.slice(3)})?\.?\s+`;
        const day = date.day === null ? '' : String.raw`0?${date.day}\s+`;
        return `${day}${month}${date.year}`;
    }
}
