import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ChromeSession } from './ChromeSession.ts';
import { StaticSiteServer } from './StaticSiteServer.ts';

/**
 * The built site (dist/) in headless Chrome: the checks a unit test cannot make, because they need
 * the rendered pages, the client bundle and /assets/site.js working together. The React pages must
 * hydrate without a console error, with every island published under a registered name and input,
 * and their view models must start: the theme applied and its toggle shown, the current page
 * marked, the menu closing on Escape and spending the first tap outside it, the reading tools
 * following the scroll. The static pages must do the same through /assets/site.js. The homepage's
 * city tile must state its time zone without JavaScript and tell the local time once hydrated. Run
 * after the build: npm run smoke --prefix web.
 */
const dist = realpathSync(fileURLToPath(new URL('../../dist/', import.meta.url)));
const ISLANDS = ['SiteHeader', 'CopyButton', 'ReadingProgress', 'TableOfContents', 'LocalTime'];
/** Each React page and the page its header island marks. */
const REACT_PAGES: readonly { readonly path: string; readonly page: string | null }[] = [
    { path: '/', page: 'home' },
    { path: '/blog/', page: 'writing' },
    { path: '/blog/doom-kotlin-port/', page: 'writing' },
    { path: '/privacy/', page: 'privacy' },
    { path: '/404.html', page: null },
];
const READING_PAGES = ['/blog/doom-kotlin-port/', '/blog/multidex-kotlin-multiplatform/', '/privacy/'];

describe('The built site in a browser', () => {
    let server: StaticSiteServer;
    let chrome: ChromeSession;
    const url = (path: string): string => `${server.origin}${path}`;
    const js = <T>(expression: string): Promise<T> => chrome.evaluate<T>(expression);

    before(async () => {
        server = await StaticSiteServer.start(dist);
        chrome = await ChromeSession.launch();
    });

    after(async () => {
        await chrome?.close();
        await server?.stop();
    });

    it('publishes every island of every React page under a registered name, with the input its page gives it', async () => {
        for (const { path, page } of REACT_PAGES) {
            await chrome.open(url(path));
            const islands = await js<{ name: string; props: string | null }[]>(
                `[...document.querySelectorAll('[data-island]')].map(element => ({ name: element.dataset.island, props: element.getAttribute('data-props') }))`,
            );
            assert.ok(islands.length > 0, `${path} has no islands`);
            for (const island of islands) {
                assert.ok(ISLANDS.includes(island.name), `${path}: unknown island ${island.name}`);
                if (island.name === 'ReadingProgress') assert.equal(island.props, null, `${path}: the progress bar takes no input`);
                else assert.equal(typeof JSON.parse(island.props ?? 'null'), 'object', `${path}: ${island.name} input is not a JSON object`);
            }
            const headers = islands.filter(island => island.name === 'SiteHeader');
            assert.equal(headers.length, 1, `${path} has ${headers.length} header islands`);
            assert.deepEqual(JSON.parse(headers[0]?.props ?? '{}'), { page }, `${path}: the header marks the wrong page`);
        }
    });

    it('hydrates every React page without a console error, hydration warning or uncaught exception', async () => {
        for (const { path } of REACT_PAGES) {
            await chrome.open(url(path));
            assert.deepEqual(chrome.problems, [], `${path} reported problems`);
            assert.equal(await js<string>(`document.documentElement.dataset.theme`), 'light', `${path}: the theme view model did not start`);
        }
    });

    it('shows the theme toggle once hydrated, switches and saves the theme, and recolours the browser chrome', async () => {
        await chrome.open(url('/'));
        assert.deepEqual(
            await js<unknown>(`(() => { const toggle = document.querySelector('.theme-toggle'); return [toggle.hidden, toggle.textContent, toggle.getAttribute('aria-label')]; })()`),
            [false, 'Dark', 'Switch to dark theme'],
        );
        assert.deepEqual(await js<string[]>(`[...document.querySelectorAll('meta[name="theme-color"]')].map(meta => meta.content)`), ['#eef0f8', '#eef0f8']);
        await chrome.click('.theme-toggle');
        assert.equal(await js<string>(`document.documentElement.dataset.theme`), 'dark');
        assert.equal(await js<string>(`localStorage.getItem('theme')`), 'dark');
        assert.deepEqual(await js<string[]>(`[...document.querySelectorAll('meta[name="theme-color"]')].map(meta => meta.content)`), ['#0b0e2a', '#0b0e2a']);
        assert.equal(await js<string>(`document.querySelector('.theme-toggle').getAttribute('aria-label')`), 'Switch to light theme');
        await js(`localStorage.removeItem('theme'), true`);
    });

    it('marks the current page in the main navigation and the footer, and the section being read on the homepage', async () => {
        await chrome.open(url('/blog/'));
        assert.equal(await js<string | null>(`document.querySelector('.home-nav a[href="/blog/"]')?.getAttribute('aria-current') ?? null`), 'page');
        assert.equal(await js<string | null>(`document.querySelector('.site-footer a[href="/blog/"]')?.getAttribute('aria-current') ?? null`), 'page');
        await chrome.open(url('/privacy/'));
        assert.equal(await js<string | null>(`document.querySelector('.site-footer a[href="/privacy/"]')?.getAttribute('aria-current') ?? null`), 'page');
        await chrome.open(url('/'));
        assert.deepEqual(await js<string[]>(`[...document.querySelectorAll('.home-nav a')].map(link => link.getAttribute('href'))`), ['#experience', '#projects', '/blog/', '#about', '/resume/']);
        await js(`document.getElementById('experience').scrollIntoView(), true`);
        await ChromeSession.sleep(500);
        assert.equal(await js<string | null>(`document.querySelector('.home-nav a[href="#experience"]').getAttribute('aria-current')`), 'location');
    });

    it('states the city’s time zone without JavaScript, and tells its local time, minute by minute, once hydrated', async () => {
        const tile = `(() => { const tile = document.querySelector('.hero-city'); return { city: tile.querySelector('.stat-label').textContent, figure: tile.querySelector('.num').textContent, time: tile.querySelector('.num time')?.textContent ?? null, note: tile.querySelector('.stat-text').textContent }; })()`;
        await chrome.send('Emulation.setScriptExecutionDisabled', { value: true });
        try {
            await chrome.open(url('/'));
            assert.deepEqual(await js<unknown>(tile), { city: 'Bengaluru', figure: 'UTC+5:30', time: null, note: 'Indian Standard Time' }, 'the page without JavaScript');
        } finally {
            await chrome.send('Emulation.setScriptExecutionDisabled', { value: false });
        }
        await chrome.open(url('/'));
        const island = await js<string | null>(`document.querySelector('[data-island="LocalTime"]')?.getAttribute('data-props') ?? null`);
        assert.deepEqual(JSON.parse(island ?? 'null'), { city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } });
        const shown = await js<{ city: string; figure: string; time: string | null; note: string }>(tile);
        const expected = await js<string[]>(`[0, 60000].map(delay => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(Date.now() - delay))`);
        assert.ok(shown.time !== null && expected.includes(shown.time), `the tile shows ${String(shown.time)}, not the time in Bengaluru (${expected.join(' or ')})`);
        assert.deepEqual([shown.city, shown.figure, shown.note], ['Bengaluru', shown.time, 'Indian Standard Time, UTC+5:30']);
        assert.deepEqual(chrome.problems, [], 'the island hydrates without a console error');
    });

    it('gives each reading page one small-screen and one wide contents list, with the same sections', async () => {
        for (const path of READING_PAGES) {
            await chrome.open(url(path));
            const lists = await js<{ compact: string[][]; wide: string[][] }>(`({
                compact: [...document.querySelectorAll('details.toc-mobile')].map(list => [...list.querySelectorAll('a')].map(link => link.hash)),
                wide: [...document.querySelectorAll('aside.toc')].map(list => [...list.querySelectorAll('a')].map(link => link.hash)),
            })`);
            assert.equal(lists.compact.length, 1, `${path}: ${lists.compact.length} small-screen contents lists`);
            assert.equal(lists.wide.length, 1, `${path}: ${lists.wide.length} wide contents lists`);
            assert.ok((lists.wide[0] ?? []).length > 0, `${path}: the contents list no sections`);
            assert.deepEqual(lists.compact[0], lists.wide[0], `${path}: the two contents lists differ`);
        }
    });

    it('closes the small-screen menu on Escape and returns focus to the Menu button', async () => {
        await chrome.open(url('/'), { width: 390 });
        await chrome.click('.home-menu summary');
        assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), true);
        await chrome.pressEscape();
        assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), false);
        assert.equal(await js<boolean>(`document.activeElement === document.querySelector('.home-menu summary')`), true);
    });

    it('spends the first tap or click outside the open small-screen menu on closing it, following nothing under it', async () => {
        const inputs = [
            { path: '/blog/', input: 'tap' },
            { path: '/blog/doom-kotlin-port/', input: 'click' },
            { path: '/games/', input: 'tap' },
        ] as const;
        for (const { path, input } of inputs) {
            await chrome.open(url(path), { width: 390 });
            // A footer link to another page, scrolled clear of the sheet the open menu covers,
            // that records whether a click ever reaches it.
            const link = await js<{ x: number; y: number; path: string }>(`(() => {
                scrollTo(0, document.documentElement.scrollHeight);
                const link = [...document.querySelectorAll('.site-footer a[href^="/"]')].find(a => a.pathname.endsWith('/') && a.pathname !== location.pathname);
                link.addEventListener('click', () => { window.smokeFollowed = true; });
                const box = link.getBoundingClientRect();
                return { x: box.x + box.width / 2, y: box.y + box.height / 2, path: link.pathname };
            })()`);
            const act = (): Promise<void> => input === 'tap' ? chrome.tap(link) : chrome.clickAt(link);
            await chrome.click('.home-menu summary');
            assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), true, `${path}: the menu opens`);
            assert.equal(
                await js<string | null>(`document.elementFromPoint(${link.x}, ${link.y})?.closest('a')?.pathname ?? null`),
                link.path,
                `${path}: the link lies under the dimmed page, clear of the menu`,
            );
            await act();
            assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), false, `${path}: the ${input} closes the menu`);
            assert.equal(await js<boolean>(`window.smokeFollowed === true`), false, `${path}: the link never hears the ${input}`);
            assert.equal(await js<string>(`location.pathname`), path, `${path}: the ${input} follows nothing`);
            // With the menu closed, the same input reaches the link and follows it.
            await act();
            let reached = '';
            for (let attempt = 0; attempt < 20 && reached !== link.path; attempt++) {
                await ChromeSession.sleep(150);
                reached = await js<string>(`location.pathname`).catch(() => '');
            }
            assert.equal(reached, link.path, `${path}: a second ${input} follows the link`);
        }
    });

    it('moves the reading progress bar and marks the section being read on an article', async () => {
        await chrome.open(url('/blog/doom-kotlin-port/'));
        assert.equal(await js<boolean>(`!document.querySelector('.article-meta .quiet-button').hidden`), true, 'the copy button is shown');
        const section = await js<string>(`[...document.querySelectorAll('aside.toc a')][2].hash.slice(1)`);
        await js(`document.getElementById(${JSON.stringify(section)}).scrollIntoView(), true`);
        await ChromeSession.sleep(400);
        assert.equal(await js<string | null>(`document.querySelector('aside.toc a[href="#${section}"]').getAttribute('aria-current')`), 'location');
        assert.ok(await js<number>(`parseFloat(document.querySelector('.reading-progress').style.transform.replace('scaleX(', ''))`) > 0);
    });

    it('runs the static pages’ script: theme, toggle, menu and reading tools, without a console error', async () => {
        for (const path of ['/games/snake/', '/bounty/privacy/']) {
            await chrome.open(url(path), { scheme: 'dark' });
            assert.deepEqual(chrome.problems, [], `${path} reported problems`);
            assert.equal(await js<string>(`document.documentElement.dataset.theme`), 'dark', `${path}: the theme was not applied`);
            assert.deepEqual(
                await js<unknown>(`(() => { const toggle = document.querySelector('[data-theme-toggle]'); return [toggle.hidden, toggle.textContent]; })()`),
                [false, 'Light'],
                `${path}: the toggle was not shown`,
            );
        }
        await chrome.open(url('/games/snake/'), { width: 390 });
        await chrome.click('.home-menu summary');
        assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), true);
        await chrome.pressEscape();
        assert.equal(await js<boolean>(`document.querySelector('.home-menu').open`), false, 'Escape closes the game page’s menu');
        await chrome.open(url('/bounty/privacy/'));
        const last = await js<string>(`[...document.querySelectorAll('.prose h2[id]')].at(-1).id`);
        await js(`document.getElementById(${JSON.stringify(last)}).scrollIntoView(), true`);
        await ChromeSession.sleep(400);
        assert.ok(await js<number>(`parseFloat(document.querySelector('[data-reading-progress]').style.transform.replace('scaleX(', ''))`) > 0, 'the progress bar moves');
        assert.equal(await js<string | null>(`document.querySelector('.toc a[href="#${last}"]')?.getAttribute('aria-current') ?? null`), 'location');
    });
});
