import type { ResumeElement } from './ResumeElement.ts';

/**
 * The text of the résumé source (projects/resume/src/resume.html) as its full view (?hide=none) shows
 * it: the full length, with no lead, and every company shown, including those whose role is marked
 * data-off (Wish and Flickerwall), which the résumé itself hides by default. The homepage lists
 * every role, so its figures are checked against this view. It applies the source's own annotations
 * the way the résumé's filter does (versions.js and build.py): an element is dropped when its tier
 * (data-t, or its parent's data-td) is above the full length's, or when its data-only gate excludes
 * the full view.
 *
 * Elements marked data-org also say which company a passage is about, so the view keeps each
 * company's text apart as well: its role entry, highlights, metrics and shipped apps.
 */
export class ResumeFullView {
    /** The highest tier the full length keeps (versions.js: LENGTHS.full.keep). */
    static readonly KEEP = 3;
    /** The tags a data-only gate is tested against in the full view: the length and the absent lead, and no hidden company. */
    static readonly VIEW_TAGS: readonly string[] = Object.freeze(['full', 'nolead']);
    private static readonly VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
    private static readonly RAW_TEXT = new Set(['script', 'style', 'title', 'textarea', 'template']);
    private static readonly ENTITIES: ReadonlyMap<string, string> = new Map([
        ['amp', '&'], ['lt', '<'], ['gt', '>'], ['quot', '"'], ['apos', "'"], ['nbsp', ' '], ['thinsp', ' '],
        ['ensp', ' '], ['emsp', ' '], ['mdash', '—'], ['ndash', '–'], ['minus', '−'], ['middot', '·'],
        ['bull', '•'], ['hellip', '…'], ['rsquo', '’'], ['lsquo', '‘'], ['rdquo', '”'], ['ldquo', '“'],
        ['rarr', '→'], ['larr', '←'], ['times', '×'], ['eacute', 'é'], ['egrave', 'è'], ['copy', '©'], ['deg', '°'],
    ]);

    /** The companies the résumé hides by default (their role entry is marked data-off); this view shows them. */
    readonly hiddenOrgs: readonly string[];
    /** Every company with a role entry, in résumé order. */
    readonly orgs: readonly string[];
    private readonly whole: string;
    private readonly byOrg: ReadonlyMap<string, string>;

    private constructor(orgs: readonly string[], hiddenOrgs: readonly string[], whole: string, byOrg: ReadonlyMap<string, string>) {
        this.orgs = Object.freeze([...orgs]);
        this.hiddenOrgs = Object.freeze([...hiddenOrgs]);
        this.whole = whole;
        this.byOrg = byOrg;
        Object.freeze(this);
    }

    static read(html: string): ResumeFullView {
        const root = ResumeFullView.parse(html);
        const roles = ResumeFullView.elements(root).filter(element =>
            element.tag === 'article' && (element.attributes.get('class') ?? '').split(/\s+/).includes('role'));
        const slug = (element: ResumeElement): string => ResumeFullView.orgsOf(element)[0] ?? '';
        const orgs = [...new Set(roles.map(slug).filter(org => org !== ''))];
        const hidden = [...new Set(roles.filter(role => role.attributes.has('data-off')).map(slug).filter(org => org !== ''))];
        const active = new Set(ResumeFullView.VIEW_TAGS);
        const whole: string[] = [];
        const byOrg = new Map<string, string[]>();
        const walk = (element: ResumeElement, parentTier: number, within: readonly string[]): void => {
            for (const child of element.children) {
                if (typeof child === 'string') {
                    whole.push(child);
                    for (const org of within) byOrg.get(org)?.push(child);
                    continue;
                }
                const tierText = child.attributes.get('data-t');
                const base = tierText === undefined ? parentTier : Number.parseInt(tierText, 10);
                const only = child.attributes.get('data-only');
                const childOrgs = ResumeFullView.orgsOf(child);
                if (base > ResumeFullView.KEEP || (only !== undefined && !ResumeFullView.gated(only, active))) continue;
                for (const org of childOrgs) if (!byOrg.has(org)) byOrg.set(org, []);
                const nested = [...new Set([...within, ...childOrgs])];
                // Elements separate words: a space on each side keeps "8</span><span>Other" apart.
                whole.push(' ');
                for (const org of nested) byOrg.get(org)?.push(' ');
                const tierDefault = child.attributes.get('data-td');
                walk(child, tierDefault === undefined ? base : Number.parseInt(tierDefault, 10), nested);
                whole.push(' ');
                for (const org of nested) byOrg.get(org)?.push(' ');
            }
        };
        walk(root, 0, []);
        return new ResumeFullView(orgs, hidden, whole.join(''), new Map([...byOrg].map(([org, parts]) => [org, parts.join('')])));
    }

    /** Everything the full view shows, entities decoded. */
    text(): string {
        return this.whole;
    }

    /** What the full view says about one company (elements marked data-org with it), or null when no element is. */
    textOf(org: string): string | null {
        return this.byOrg.get(org) ?? null;
    }

    /** A data-only gate (versions.js: gated()): "!x" excludes a tag, other tags admit one of them. */
    private static gated(value: string, active: ReadonlySet<string>): boolean {
        let positive = false;
        let hit = false;
        for (const token of value.split(/\s+/).filter(Boolean)) {
            if (token.startsWith('!')) {
                if (active.has(token.slice(1))) return false;
            } else {
                positive = true;
                hit = hit || active.has(token);
            }
        }
        return !positive || hit;
    }

    private static orgsOf(element: ResumeElement): string[] {
        return (element.attributes.get('data-org') ?? '').split(/\s+/).filter(Boolean);
    }

    private static elements(element: ResumeElement): ResumeElement[] {
        return element.children.flatMap(child => (typeof child === 'string' ? [] : [child, ...ResumeFullView.elements(child)]));
    }

    /** A tolerant parse into elements and decoded text; script, style and title contents are skipped. */
    private static parse(html: string): ResumeElement {
        const root: ResumeElement = { tag: '#document', attributes: new Map(), children: [] };
        const stack: ResumeElement[] = [root];
        const token = /<!--[\s\S]*?-->|<!(?:[^>]*)>|<(\/?)([A-Za-z][A-Za-z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</g;
        let match: RegExpExecArray | null;
        while ((match = token.exec(html)) !== null) {
            const [whole, closing, name, rest, text] = match;
            const top = stack[stack.length - 1] ?? root;
            if (text !== undefined) {
                top.children.push(ResumeFullView.decode(text));
            } else if (name === undefined) {
                if (whole === '<') top.children.push('<');
            } else if (closing === '/') {
                const tag = name.toLowerCase();
                const open = stack.map(element => element.tag).lastIndexOf(tag);
                if (open > 0) stack.length = open;
            } else {
                const tag = name.toLowerCase();
                const element: ResumeElement = { tag, attributes: ResumeFullView.attributes(rest ?? ''), children: [] };
                top.children.push(element);
                if (ResumeFullView.RAW_TEXT.has(tag)) {
                    const end = html.toLowerCase().indexOf(`</${tag}`, token.lastIndex);
                    token.lastIndex = end === -1 ? html.length : end;
                } else if (!ResumeFullView.VOID.has(tag) && !(rest ?? '').trimEnd().endsWith('/')) {
                    stack.push(element);
                }
            }
        }
        return root;
    }

    private static attributes(source: string): Map<string, string> {
        const attributes = new Map<string, string>();
        for (const match of source.matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
            const [, name, double, single, bare] = match;
            if (name !== undefined) attributes.set(name.toLowerCase(), ResumeFullView.decode(double ?? single ?? bare ?? ''));
        }
        return attributes;
    }

    private static decode(text: string): string {
        return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z][a-z0-9]*));/gi, (entity, decimal, hex, name) => {
            if (decimal !== undefined) return String.fromCodePoint(Number.parseInt(decimal, 10));
            if (hex !== undefined) return String.fromCodePoint(Number.parseInt(hex, 16));
            return ResumeFullView.ENTITIES.get(String(name).toLowerCase()) ?? entity;
        });
    }
}
