import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ArticleSection } from '../../../src/domain/model/ArticleSection.ts';
import { Islands } from '../../../src/presentation/common/Islands.ts';

/** What the browser reads back: the island's input after it has been published as JSON. */
const published = (props: unknown): unknown => JSON.parse(JSON.stringify(props));

describe('Islands', () => {
    it('describes the header with the page the navigation marks', () => {
        assert.deepEqual(Islands.siteHeader({ page: 'home' }), { name: 'SiteHeader', props: { page: 'home' } });
        assert.equal(JSON.stringify(Islands.siteHeader({ page: null }).props), '{"page":null}');
    });

    it('describes a copy button by label, value and confirmation, in that order', () => {
        const island = Islands.copyButton({ label: 'Copy feed address', value: 'https://example.com/feed.xml', copied: 'Copied.' });
        assert.equal(island.name, 'CopyButton');
        assert.equal(JSON.stringify(island.props), '{"label":"Copy feed address","value":"https://example.com/feed.xml","copied":"Copied."}');
    });

    it('gives the reading progress bar no input', () => {
        assert.deepEqual(Islands.readingProgress(), { name: 'ReadingProgress', props: undefined });
    });

    it('describes both contents lists, marking only the compact one', () => {
        const sections = [new ArticleSection('frames', 'Frames'), new ArticleSection('player', 'Player')];
        assert.equal(
            JSON.stringify(Islands.tableOfContents(Islands.sections(sections, true)).props),
            '{"items":[{"id":"frames","label":"Frames"},{"id":"player","label":"Player"}],"compact":true}',
        );
        assert.equal(JSON.stringify(Islands.tableOfContents(Islands.sections(sections, false)).props), '{"items":[{"id":"frames","label":"Frames"},{"id":"player","label":"Player"}]}');
        assert.equal(Islands.tableOfContents(Islands.sections(sections, false)).name, 'TableOfContents');
    });

    it('describes a city’s local time by the city and its time zone, in that order', () => {
        const island = Islands.localTime({ city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } });
        assert.equal(island.name, 'LocalTime');
        assert.equal(JSON.stringify(island.props), '{"city":"Bengaluru","timeZone":{"id":"Asia/Kolkata","name":"Indian Standard Time","utcOffset":"+05:30"}}');
    });

    it('reads back exactly the input it published, for every island', () => {
        for (const page of ['home', 'writing', null]) {
            assert.deepEqual(Islands.siteHeaderInput(published(Islands.siteHeader({ page }).props)), { page });
        }
        const copy = { label: 'Copy article link', value: 'https://example.com/blog/x/', copied: 'Article link copied.' };
        assert.deepEqual(Islands.copyButtonInput(published(Islands.copyButton(copy).props)), copy);
        for (const compact of [true, false]) {
            const input = { items: [{ id: 'frames', label: 'Frames' }, { id: 'player', label: 'Player' }], compact };
            assert.deepEqual(Islands.tableOfContentsInput(published(Islands.tableOfContents(input).props)), input);
        }
        const city = { city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } };
        assert.deepEqual(Islands.localTimeInput(published(Islands.localTime(city).props)), city);
    });

    it('rejects published input of the wrong shape, naming the key', () => {
        assert.throws(() => Islands.siteHeaderInput(undefined), { name: 'TypeError', message: /The input of SiteHeader must be a JSON object/ });
        assert.throws(() => Islands.siteHeaderInput({ page: 3 }), /Island input "page" must be text or null, not 3/);
        assert.throws(() => Islands.copyButtonInput({ label: 'Copy', value: 'x' }), /Island input "copied" must be text, not undefined/);
        assert.throws(() => Islands.copyButtonInput([]), /The input of CopyButton must be a JSON object/);
        assert.throws(() => Islands.tableOfContentsInput({ items: 'none' }), /Island input "items" must be a list of sections/);
        assert.throws(() => Islands.tableOfContentsInput({ items: [{ id: 'x' }] }), /Island input "label" must be text/);
        assert.throws(() => Islands.tableOfContentsInput({ items: [], compact: 'yes' }), /Island input "compact" must be true or false/);
        assert.throws(() => Islands.localTimeInput({ city: 'Bengaluru' }), /The input of a time zone must be a JSON object/);
        assert.throws(() => Islands.localTimeInput({ city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'IST', utcOffset: 330 } }), /Island input "utcOffset" must be text, not 330/);
        assert.throws(() => Islands.localTimeInput(null), /The input of LocalTime must be a JSON object/);
    });

    it('reads a missing "compact" as the sidebar, and a header without a page as marking none', () => {
        assert.equal(Islands.tableOfContentsInput({ items: [] }).compact, false);
        assert.deepEqual(Islands.siteHeaderInput({}), { page: null });
    });
});
