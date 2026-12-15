/**
 * The invariant checks that the domain's constructors share. Each check returns what it accepted,
 * so a constructor validates and assigns in one step, and throws a RangeError naming the field
 * otherwise. Values are never trimmed or rewritten: content reaches the page exactly as stored.
 */
export class Guard {
    private static readonly ANCHOR = /^[A-Za-z][A-Za-z0-9_-]*$/;
    private static readonly SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    private static readonly HREF = /^(?:\/(?!\/)|#|https:\/\/|http:\/\/|mailto:)\S*$/;
    private static readonly EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    private static readonly WEB_ADDRESS = /^https:\/\/[^/\s]+\S*$/;
    private static readonly SITE_PATH = /^\/(?!\/)\S*$/;

    /** Text with at least one non-space character. */
    static text(value: string, field: string): string {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new RangeError(`${field} must be non-blank text.`);
        }
        return value;
    }

    /** Absent (null or undefined, returned as null) or non-blank text. */
    static optionalText(value: string | null | undefined, field: string): string | null {
        return value === null || value === undefined ? null : Guard.text(value, field);
    }

    /** An HTML id usable as a page anchor: a letter, then letters, digits, hyphens or underscores. */
    static anchor(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.ANCHOR.test(value)) {
            throw new RangeError(`${field} must be an anchor id (a letter, then letters, digits, hyphens or underscores), not "${value}".`);
        }
        return value;
    }

    /** A URL slug: lowercase letters and digits in hyphen-separated words. */
    static slug(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.SLUG.test(value)) {
            throw new RangeError(`${field} must be lowercase words joined by hyphens, not "${value}".`);
        }
        return value;
    }

    /** A link destination: a path on this site, an in-page anchor, a web address or an email address. */
    static href(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.HREF.test(value)) {
            throw new RangeError(`${field} must start with "/", "#", "https://", "http://" or "mailto:", not "${value}".`);
        }
        return value;
    }

    /** A root-relative path on this site, such as /assets/images/projects/bounty-icon.webp. */
    static sitePath(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.SITE_PATH.test(value)) {
            throw new RangeError(`${field} must be a path starting with a single "/", not "${value}".`);
        }
        return value;
    }

    /** An absolute https:// address. */
    static webAddress(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.WEB_ADDRESS.test(value)) {
            throw new RangeError(`${field} must be an https:// address, not "${value}".`);
        }
        return value;
    }

    static email(value: string, field: string): string {
        if (typeof value !== 'string' || !Guard.EMAIL.test(value)) {
            throw new RangeError(`${field} must be an email address, not "${value}".`);
        }
        return value;
    }

    /** A finite number no smaller than the minimum. */
    static measurement(value: number, field: string, minimum: number = -Infinity): number {
        if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum) {
            throw new RangeError(`${field} must be a finite number${minimum > -Infinity ? ` of at least ${minimum}` : ''}, not ${value}.`);
        }
        return value;
    }

    static positiveInteger(value: number, field: string): number {
        if (!Number.isInteger(value) || value < 1) {
            throw new RangeError(`${field} must be a whole number of at least 1, not ${value}.`);
        }
        return value;
    }

    static nonNegativeInteger(value: number, field: string): number {
        if (!Number.isInteger(value) || value < 0) {
            throw new RangeError(`${field} must be a whole number of at least 0, not ${value}.`);
        }
        return value;
    }

    /** A frozen copy of the list, which may be empty. */
    static list<T>(values: readonly T[], field: string): readonly T[] {
        if (!Array.isArray(values)) throw new RangeError(`${field} must be a list.`);
        return Object.freeze([...values]);
    }

    /** A frozen copy of a list that holds at least one item. */
    static nonEmptyList<T>(values: readonly T[], field: string): readonly T[] {
        const list = Guard.list(values, field);
        if (list.length === 0) throw new RangeError(`${field} must not be empty.`);
        return list;
    }

    /** A frozen copy of a non-empty list of distinct, non-blank texts. */
    static textList(values: readonly string[], field: string): readonly string[] {
        const list = Guard.nonEmptyList(values, field);
        list.forEach((value, index) => Guard.text(value, `${field} item ${index + 1}`));
        Guard.distinct(list, field);
        return list;
    }

    /** Fails when a key appears more than once, naming the first repeated key. */
    static distinct(keys: readonly string[], field: string): void {
        const seen = new Set<string>();
        for (const key of keys) {
            if (seen.has(key)) throw new RangeError(`${field} repeats "${key}".`);
            seen.add(key);
        }
    }
}
