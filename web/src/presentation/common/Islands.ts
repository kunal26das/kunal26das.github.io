import type { CopyButtonInput } from '../viewmodel/state/CopyButtonInput.ts';
import type { IslandState } from '../viewmodel/state/IslandState.ts';
import type { LocalTimeInput } from '../viewmodel/state/LocalTimeInput.ts';
import type { SiteHeaderInput } from '../viewmodel/state/SiteHeaderInput.ts';
import type { TableOfContentsInput } from '../viewmodel/state/TableOfContentsInput.ts';

/**
 * The interactive islands a page can hold: the names the build and the browser register them
 * under, and the input each is created from, both ways. The build writes an island's input as JSON
 * in its data-props attribute (so the key names and order are part of the rendered page), and the
 * browser reads it back with the matching reader, which rejects input of the wrong shape. Writer
 * and reader live side by side, so the two cannot drift apart.
 */
export class Islands {
    static readonly SITE_HEADER = 'SiteHeader';
    static readonly COPY_BUTTON = 'CopyButton';
    static readonly READING_PROGRESS = 'ReadingProgress';
    static readonly TABLE_OF_CONTENTS = 'TableOfContents';
    static readonly LOCAL_TIME = 'LocalTime';

    /** The header: brand, main navigation, small-screen menu and theme toggle, for a page the navigation may mark. */
    static siteHeader(input: SiteHeaderInput): IslandState {
        return { name: Islands.SITE_HEADER, props: { page: input.page } };
    }

    /** A button that copies a fixed address and confirms it. */
    static copyButton(input: CopyButtonInput): IslandState {
        return { name: Islands.COPY_BUTTON, props: { label: input.label, value: input.value, copied: input.copied } };
    }

    /** The bar that shows how far through the reading column the visitor is; it takes no input. */
    static readingProgress(): IslandState {
        return { name: Islands.READING_PROGRESS, props: undefined };
    }

    /** The contents list: compact is the small-screen disclosure, otherwise the wide-screen sidebar. */
    static tableOfContents(input: TableOfContentsInput): IslandState {
        const items = input.items.map(item => ({ id: item.id, label: item.label }));
        return { name: Islands.TABLE_OF_CONTENTS, props: input.compact ? { items, compact: true } : { items } };
    }

    /** The contents input for a page's sections, from each section's heading id and title. */
    static sections(sections: readonly { readonly id: string; readonly title: string }[], compact: boolean): TableOfContentsInput {
        return { items: sections.map(section => ({ id: section.id, label: section.title })), compact };
    }

    /** A city's local time, from the city and its time zone: its IANA name, English name and ISO offset. */
    static localTime(input: LocalTimeInput): IslandState {
        const zone = input.timeZone;
        return { name: Islands.LOCAL_TIME, props: { city: input.city, timeZone: { id: zone.id, name: zone.name, utcOffset: zone.utcOffset } } };
    }

    /** Reads a local-time island's published input. */
    static localTimeInput(props: unknown): LocalTimeInput {
        const input = Islands.object(props, Islands.LOCAL_TIME);
        const zone = Islands.object(input['timeZone'], 'a time zone');
        return {
            city: Islands.text(input, 'city'),
            timeZone: { id: Islands.text(zone, 'id'), name: Islands.text(zone, 'name'), utcOffset: Islands.text(zone, 'utcOffset') },
        };
    }

    /** Reads a header island's published input. */
    static siteHeaderInput(props: unknown): SiteHeaderInput {
        const input = Islands.object(props, Islands.SITE_HEADER);
        const page = input['page'];
        if (page !== null && page !== undefined && typeof page !== 'string') {
            throw new TypeError(`Island input "page" must be text or null, not ${JSON.stringify(page)}.`);
        }
        return { page: page ?? null };
    }

    /** Reads a copy button island's published input. */
    static copyButtonInput(props: unknown): CopyButtonInput {
        const input = Islands.object(props, Islands.COPY_BUTTON);
        return { label: Islands.text(input, 'label'), value: Islands.text(input, 'value'), copied: Islands.text(input, 'copied') };
    }

    /** Reads a contents island's published input; without "compact" it is the sidebar. */
    static tableOfContentsInput(props: unknown): TableOfContentsInput {
        const input = Islands.object(props, Islands.TABLE_OF_CONTENTS);
        const items = input['items'];
        if (!Array.isArray(items)) throw new TypeError('Island input "items" must be a list of sections.');
        const compact = input['compact'];
        if (compact !== undefined && typeof compact !== 'boolean') throw new TypeError(`Island input "compact" must be true or false, not ${JSON.stringify(compact)}.`);
        return {
            items: items.map((item: unknown) => {
                const section = Islands.object(item, 'a contents section');
                return { id: Islands.text(section, 'id'), label: Islands.text(section, 'label') };
            }),
            compact: compact === true,
        };
    }

    private static object(value: unknown, island: string): Readonly<Record<string, unknown>> {
        if (value === null || typeof value !== 'object' || Array.isArray(value)) {
            throw new TypeError(`The input of ${island} must be a JSON object, not ${JSON.stringify(value)}.`);
        }
        return value as Readonly<Record<string, unknown>>;
    }

    private static text(input: Readonly<Record<string, unknown>>, key: string): string {
        const value = input[key];
        if (typeof value !== 'string') throw new TypeError(`Island input "${key}" must be text, not ${JSON.stringify(value)}.`);
        return value;
    }
}
