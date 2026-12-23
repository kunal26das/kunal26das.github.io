// Renders the link-preview cards, 1200x630 each, from the HTML templates beside this script:
//
//   site.html        -> site/assets/images/social-card.png          the site card
//   article.html     -> site/assets/images/social/<slug>.png        one card per article
//   experiment.html  -> projects/involute/og-image.jpg               Involute Explorer
//   app.html         -> site/touche/assets/touche-card.png           Touche
//
// The words come from the content records (articles.ts, experience.ts, experiments.ts,
// homePage.ts, profile.ts and site.ts under web/src/adapters/content/record/, which Node reads
// with their types stripped) and, for Involute Explorer and Touche, from their own pages. The
// templates use the site's stylesheets, fonts and icons, which a throwaway local server serves
// from site/. Headless Chrome draws each card: CHROME_PATH, then Chrome, Chromium or Edge in the
// usual places. PNG cards are written as palettes of at most 256 colours that keep every flat
// fill exact; the Involute card stays a JPEG under the name its pages already link.
//
// The published build never runs this script; run it after changing a template, an article or
// the records the cards show, and commit the images it writes:
//
//   node scripts/social_cards/render.mjs [--out <dir>] [--only <name>[,<name>...]]
//
//   --out   write under <dir>, at the same relative paths, instead of into the repository
//   --only  render only these cards: site, involute, touche or an article's slug
//
// It needs Node.js 22.18 or later, as web/ does (for its type stripping), and nothing else.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { delimiter, dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const SITE = join(ROOT, 'site');
const RECORDS = join(ROOT, 'web', 'src', 'adapters', 'content', 'record');
const WIDTH = 1200;
const HEIGHT = 630;
// A colour covering at least this many pixels is a flat fill: the palette keeps it exactly.
const FILL = 300;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December'];

function options(argv) {
    const result = { out: ROOT, only: null };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === '--out') result.out = resolve(argv[++i] ?? '');
        else if (argv[i] === '--only') result.only = new Set((argv[++i] ?? '').split(',').filter(Boolean));
        else throw new Error(`Unknown argument ${argv[i]}. Use --out <dir> or --only <names>.`);
    }
    return result;
}

async function record(file, name) {
    const module = await import(pathToFileURL(join(RECORDS, file)).href);
    if (module[name] === undefined) throw new Error(`${file} exports no ${name}.`);
    return module[name];
}

// Templates: {{key}} takes the escaped value; <!--each key-->...<!--/each--> repeats its contents
// for every item of a list, with the item's own keys.
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function fill(template, values) {
    const expanded = template.replace(/<!--each (\w+)-->([\s\S]*?)<!--\/each-->/g, (_, key, part) => {
        if (!Array.isArray(values[key])) throw new Error(`The template repeats ${key}, which is not a list.`);
        return values[key].map(item => fill(part, item)).join('');
    });
    return expanded.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        if (values[key] === undefined || values[key] === null) throw new Error(`The template needs ${key}.`);
        return escapeHtml(values[key]);
    });
}
const template = name => readFileSync(join(HERE, name), 'utf8');

// Text from a page of the site: the first match of a pattern, without its tags.
function text(html) {
    return html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
}
function pick(html, pattern, what) {
    const match = html.match(pattern);
    if (!match) throw new Error(`Could not find ${what}.`);
    return text(match[1]);
}

function published(article) {
    const [year, month, day] = article.published.split('-').map(Number);
    return article.datePrecision === 'month' ? `${MONTHS[month - 1]} ${year}` : `${day} ${MONTHS[month - 1]} ${year}`;
}
function roleDate(value) {
    if (value === null) return 'present';
    const [year, month] = value.split('-');
    return month === undefined ? year : `${MONTHS[Number(month) - 1].slice(0, 3)} ${year}`;
}

// The Involute diagram as the explorer draws it, in a square of the tile's size, from the
// explorer's own geometry: the base circle, the curve traced so far, the taut string from T to P
// and the centre distance from O. The view fits the circle and the traced curve; the faint full
// curve runs on past the tile's edges.
function diagram(size) {
    const G = createRequire(import.meta.url)(join(ROOT, 'projects', 'involute', 'geometry.js'));
    const unwind = G.radians(225);
    const curve = Array.from({ length: 501 }, (_, i) => G.point(1, G.maxUnwind * i / 500));
    const traced = Array.from({ length: 241 }, (_, i) => G.point(1, unwind * i / 240));
    const xs = traced.map(p => p.x).concat(-1, 1), ys = traced.map(p => p.y).concat(-1, 1);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const margin = 52;
    const scale = Math.min((size - 2 * margin) / (maxX - minX), (size - 2 * margin) / (maxY - minY));
    const cx = size / 2 - (minX + maxX) * scale / 2, cy = size / 2 + (minY + maxY) * scale / 2;
    const sx = x => cx + x * scale, sy = y => cy - y * scale;
    const n = value => Number(value.toFixed(2));
    const path = points => points.map((p, i) => `${i ? 'L' : 'M'}${n(sx(p.x))},${n(sy(p.y))}`).join(' ');
    const selected = G.point(1, unwind), tangent = { x: Math.cos(unwind), y: Math.sin(unwind) };
    const cell = size / 20;
    return {
        size, cell, gridX: n(cx % cell), gridY: n(cy % cell), cx: n(cx), cy: n(cy), r: n(scale),
        full: path(curve), traced: path(traced),
        px: n(sx(selected.x)), py: n(sy(selected.y)), tx: n(sx(tangent.x)), ty: n(sy(tangent.y)),
        ox: n(cx + 14), oy: n(cy + 30),
        tlx: n(sx(tangent.x) + 26 * Math.cos(unwind) - 7), tly: n(sy(tangent.y) - 26 * Math.sin(unwind) + 8),
        plx: n(sx(selected.x) + 18), ply: n(sy(selected.y) - 18),
    };
}

async function cards() {
    const [articles, experience, experiments, homePage, profile, site] = await Promise.all([
        record('articles.ts', 'articles'), record('experience.ts', 'experience'), record('experiments.ts', 'experiments'),
        record('homePage.ts', 'homePage'), record('profile.ts', 'profile'), record('site.ts', 'site')]);
    const host = new URL(site.origin).host;
    const common = { name: profile.name, host };
    const list = [];
    // The headline tile is cobalt, so Licious's own cobalt tile beneath it takes the deep shade.
    list.push({
        name: 'site', template: 'site.html', target: 'site/assets/images/social-card.png',
        values: {
            ...common, role: homePage.hero.role, title: homePage.hero.title,
            roles: experience.map(role => ({
                tone: role.family === 'cobalt' ? 'cobalt-deep' : role.family, company: role.company, title: role.title,
                dates: `${roleDate(role.start)} to ${roleDate(role.end)}`,
            })),
        },
    });
    for (const article of articles) {
        list.push({
            name: article.slug, template: 'article.html', target: `site/assets/images/social/${article.slug}.png`, fitted: true,
            values: { ...common, slug: article.slug, topic: article.topic, title: article.title, subtitle: article.subtitle,
                minutes: article.readingTime, published: published(article) },
        });
    }
    const involute = readFileSync(join(ROOT, 'projects', 'involute', 'index.html'), 'utf8');
    const explorer = experiments.find(project => project.links.some(link => link.href === '/involute/'));
    if (!explorer) throw new Error('experiments.ts lists no project linking /involute/.');
    list.push({
        name: 'involute', template: 'experiment.html', target: 'projects/involute/og-image.jpg', jpeg: true,
        values: { ...common, title: explorer.name, tagline: pick(involute, /<div class="intro-copy"><p>([\s\S]*?)<\/p>/, 'the Involute tagline'), ...diagram(460) },
    });
    const touche = readFileSync(join(SITE, 'touche', 'index.html'), 'utf8');
    const lede = pick(touche, /<p class="product-lede"[^>]*>([\s\S]*?)<\/p>/, 'the Touché lede');
    list.push({
        name: 'touche', template: 'app.html', target: 'site/touche/assets/touche-card.png',
        values: {
            key: 'touche', app: pick(touche, /<span class="brand-name">([\s\S]*?)<\/span>/, 'the Touché name'),
            host: `${host}/touche`, icon: '/touche/assets/touche-icon.png',
            title: pick(touche, /<h1 id="hero-title">([\s\S]*?)<\/h1>/, 'the Touché headline'),
            lede: lede.slice(0, lede.indexOf('.') + 1),
            benefits: [...touche.matchAll(/<article class="bento-tile"><h3>([\s\S]*?)<\/h3>/g)].map(m => ({ text: text(m[1]) })),
        },
    });
    return list;
}

// A local server for the cards and the site's own stylesheets, fonts and icons.
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8' };
function serve(pages) {
    const server = createServer((request, response) => {
        const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        let body = null;
        if (path.startsWith('/cards/')) {
            const name = path.slice('/cards/'.length);
            if (pages.has(name)) body = pages.get(name);
            else if (name === 'card.css') body = readFileSync(join(HERE, 'card.css'));
        } else {
            const file = normalize(join(SITE, path));
            if (file.startsWith(SITE + sep) && existsSync(file)) body = readFileSync(file);
        }
        if (body === null) { response.writeHead(404).end(); return; }
        response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
    });
    return new Promise(done => server.listen(0, '127.0.0.1', () => done(server)));
}

// Headless Chrome over the DevTools protocol, with Node's own WebSocket.
function executable() {
    if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
    const apps = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];
    for (const app of apps) if (existsSync(app)) return app;
    const commands = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];
    for (const folder of (process.env.PATH ?? '').split(delimiter)) {
        for (const command of commands) if (folder && existsSync(join(folder, command))) return join(folder, command);
    }
    throw new Error('No Chrome, Chromium or Edge found; set CHROME_PATH to one.');
}
const sleep = ms => new Promise(done => setTimeout(done, ms));
async function browser() {
    const profile = mkdtempSync(join(tmpdir(), 'social-cards-'));
    const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
        '--force-color-profile=srgb', '--remote-debugging-port=0', `--user-data-dir=${profile}`];
    if (process.platform === 'linux' && process.env.CI !== undefined) flags.push('--no-sandbox');
    const child = spawn(executable(), [...flags, 'about:blank'], { stdio: 'ignore' });
    let port;
    for (let i = 0; i < 200 && !port; i++) {
        try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await sleep(100); }
    }
    if (!port) throw new Error('Chrome did not report its DevTools port.');
    let page;
    for (let i = 0; i < 100 && !page; i++) {
        try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(target => target.type === 'page'); } catch { /* still starting */ }
        if (!page) await sleep(100);
    }
    if (!page) throw new Error('Chrome opened no page.');
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((done, fail) => { socket.addEventListener('open', done, { once: true }); socket.addEventListener('error', fail, { once: true }); });
    let sequence = 0;
    const pending = new Map(), listeners = new Set();
    socket.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.id !== undefined) { pending.get(message.id)?.(message); pending.delete(message.id); }
        else for (const listener of listeners) listener(message);
    });
    const send = async (method, params = {}) => {
        const id = ++sequence;
        const reply = new Promise(done => pending.set(id, done));
        socket.send(JSON.stringify({ id, method, params }));
        const message = await reply;
        if (message.error) throw new Error(`${method}: ${message.error.message}`);
        return message.result;
    };
    const evaluate = async expression => {
        const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
        return result.result.value;
    };
    const open = async url => {
        const loaded = new Promise(done => {
            const listener = message => { if (message.method === 'Page.loadEventFired') { listeners.delete(listener); done(); } };
            listeners.add(listener);
        });
        await send('Page.navigate', { url });
        await loaded;
    };
    const close = async () => {
        socket.close();
        child.kill();
        await new Promise(done => { if (child.exitCode !== null) done(); else child.once('exit', done); });
        rmSync(profile, { recursive: true, force: true });
    };
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    return { send, evaluate, open, close };
}

// PNG reading and writing (8-bit, non-interlaced), enough for Chrome's screenshots.
function chunks(png) {
    if (!png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw new Error('Not a PNG.');
    const list = [];
    for (let at = 8; at < png.length;) {
        const length = png.readUInt32BE(at);
        list.push({ type: png.toString('latin1', at + 4, at + 8), data: png.subarray(at + 8, at + 8 + length) });
        at += 12 + length;
    }
    return list;
}
function decode(png) {
    const parts = chunks(png);
    const header = parts.find(part => part.type === 'IHDR').data;
    const width = header.readUInt32BE(0), height = header.readUInt32BE(4);
    const depth = header[8], type = header[9], interlace = header[12];
    const channels = { 2: 3, 6: 4 }[type];
    if (depth !== 8 || !channels || interlace !== 0) throw new Error(`Unsupported PNG (depth ${depth}, colour type ${type}, interlace ${interlace}).`);
    const raw = inflateSync(Buffer.concat(parts.filter(part => part.type === 'IDAT').map(part => part.data)));
    const stride = width * channels;
    const pixels = Buffer.alloc(height * stride);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)];
        const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        const at = y * stride;
        for (let x = 0; x < stride; x++) {
            const a = x >= channels ? pixels[at + x - channels] : 0;
            const b = y > 0 ? pixels[at - stride + x] : 0;
            const c = x >= channels && y > 0 ? pixels[at - stride + x - channels] : 0;
            let value = line[x];
            if (filter === 1) value += a;
            else if (filter === 2) value += b;
            else if (filter === 3) value += (a + b) >> 1;
            else if (filter === 4) {
                const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
                value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
            } else if (filter !== 0) throw new Error(`Unknown PNG filter ${filter}.`);
            pixels[at + x] = value & 255;
        }
    }
    const rgb = Buffer.alloc(width * height * 3);
    for (let i = 0, j = 0; i < pixels.length; i += channels, j += 3) {
        if (channels === 4 && pixels[i + 3] !== 255) throw new Error('The card has transparent pixels.');
        rgb[j] = pixels[i]; rgb[j + 1] = pixels[i + 1]; rgb[j + 2] = pixels[i + 2];
    }
    return { width, height, rgb };
}
function chunk(type, data) {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, 'latin1');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
}
function encode(width, height, type, palette, rows) {
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8; header[9] = type;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
        ...(palette ? [chunk('PLTE', palette)] : []), chunk('IDAT', deflateSync(rows, { level: 9, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// A palette by median cut, refined by two k-means passes, with every flat fill kept as its own
// exact entry. Returns null when the fills alone would not fit in a palette.
const red = c => c >> 16, green = c => (c >> 8) & 255, blue = c => c & 255;
const distance = (c, d) => (red(c) - red(d)) ** 2 + (green(c) - green(d)) ** 2 + (blue(c) - blue(d)) ** 2;
function medianCut(colours, count) {
    const boxes = colours.length ? [colours] : [];
    const channel = [red, green, blue];
    const spread = box => channel.map(f => { let lo = 255, hi = 0; for (const [c] of box) { lo = Math.min(lo, f(c)); hi = Math.max(hi, f(c)); } return hi - lo; });
    const weight = box => box.reduce((sum, [, n]) => sum + n, 0);
    while (boxes.length < count) {
        let best = -1, score = 0;
        boxes.forEach((box, i) => { if (box.length > 1) { const s = Math.max(...spread(box)) * weight(box); if (s > score) { score = s; best = i; } } });
        if (best < 0) break;
        const box = boxes[best], ranges = spread(box), f = channel[ranges.indexOf(Math.max(...ranges))];
        box.sort((p, q) => f(p[0]) - f(q[0]));
        const half = weight(box) / 2;
        let at = 0, seen = 0;
        while (at < box.length - 1 && seen + box[at][1] <= half) seen += box[at++][1];
        at = Math.min(Math.max(at, 1), box.length - 1);
        boxes.splice(best, 1, box.slice(0, at), box.slice(at));
    }
    return boxes.map(box => {
        const total = weight(box);
        const mean = f => Math.round(box.reduce((sum, [c, n]) => sum + f(c) * n, 0) / total);
        return (mean(red) << 16) | (mean(green) << 8) | mean(blue);
    });
}
function quantize({ width, height, rgb }) {
    const counts = new Map();
    for (let i = 0; i < rgb.length; i += 3) {
        const c = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
        counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    const fills = [...counts].filter(([, n]) => n >= FILL).map(([c]) => c);
    if (fills.length > 256) return { png: null, fills: fills.length, colours: counts.size };
    const rest = [...counts].filter(([, n]) => n < FILL);
    let centres = counts.size <= 256 ? rest.map(([c]) => c) : medianCut(rest, 256 - fills.length);
    const nearest = (c, entries) => { let best = 0, d = Infinity; entries.forEach((e, i) => { const k = distance(c, e); if (k < d) { d = k; best = i; } }); return best; };
    for (let pass = 0; pass < 2 && counts.size > 256; pass++) {
        const sums = centres.map(() => [0, 0, 0, 0]);
        for (const [c, n] of rest) {
            const palette = [...fills, ...centres], i = nearest(c, palette) - fills.length;
            if (i >= 0) { const s = sums[i]; s[0] += red(c) * n; s[1] += green(c) * n; s[2] += blue(c) * n; s[3] += n; }
        }
        centres = centres.map((c, i) => sums[i][3] ? (Math.round(sums[i][0] / sums[i][3]) << 16) | (Math.round(sums[i][1] / sums[i][3]) << 8) | Math.round(sums[i][2] / sums[i][3]) : c);
    }
    const palette = [...new Set([...fills, ...centres])];
    const index = new Map(palette.map((c, i) => [c, i]));
    for (const c of counts.keys()) if (!index.has(c)) index.set(c, nearest(c, palette));
    const rows = Buffer.alloc((width + 1) * height);
    for (let y = 0, i = 0; y < height; y++) {
        rows[y * (width + 1)] = 0;
        for (let x = 0; x < width; x++, i += 3) rows[y * (width + 1) + 1 + x] = index.get((rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2]);
    }
    const table = Buffer.alloc(palette.length * 3);
    palette.forEach((c, i) => { table[i * 3] = red(c); table[i * 3 + 1] = green(c); table[i * 3 + 2] = blue(c); });
    return { png: encode(width, height, 3, table, rows), fills: fills.length, colours: counts.size, entries: palette.length };
}
function truecolour({ width, height, rgb }) {
    const rows = Buffer.alloc((width * 3 + 1) * height);
    for (let y = 0; y < height; y++) {
        rows[y * (width * 3 + 1)] = 0;
        rgb.copy(rows, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
    }
    return encode(width, height, 2, null, rows);
}

async function main() {
    const { out, only } = options(process.argv.slice(2));
    const list = (await cards()).filter(card => !only || only.has(card.name));
    if (only) for (const name of only) if (!list.some(card => card.name === name)) throw new Error(`There is no card named ${name}.`);
    const pages = new Map(list.map(card => [`${card.name}.html`, fill(template(card.template), card.values)]));
    const server = await serve(pages);
    const chrome = await browser();
    try {
        for (const card of list) {
            await chrome.open(`http://127.0.0.1:${server.address().port}/cards/${card.name}.html`);
            const state = await chrome.evaluate(`(async () => {
                await document.fonts.ready;
                await Promise.all([...document.images].map(image => image.decode().catch(() => null)));
                for (let i = 0; i < 100 && ${card.fitted ? 'true' : 'false'} && !document.documentElement.dataset.fitted; i++) await new Promise(r => setTimeout(r, 50));
                const clipped = [...document.querySelectorAll('.bento-tile')].filter(tile => tile.scrollHeight > tile.clientHeight + 1 || tile.scrollWidth > tile.clientWidth + 1).map(tile => tile.className);
                return { fonts: [...new Set([...document.fonts].filter(font => font.status === 'loaded').map(font => font.family))],
                         broken: [...document.images].filter(image => !image.naturalWidth).map(image => image.src),
                         clipped, size: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
                         fitted: document.documentElement.dataset.fitted || '' };
            })()`);
            const problems = [];
            for (const family of ['Bricolage Grotesque', 'Figtree']) if (!state.fonts.some(font => font.replace(/"/g, '') === family)) problems.push(`${family} did not load`);
            if (state.broken.length) problems.push(`images did not load: ${state.broken.join(', ')}`);
            if (state.clipped.length) problems.push(`content overflows: ${state.clipped.join('; ')}`);
            if (state.size[0] > WIDTH || state.size[1] > HEIGHT) problems.push(`the page is ${state.size.join('x')}`);
            if (card.fitted && !state.fitted) problems.push('the title was not fitted');
            if (problems.length) throw new Error(`${card.name}: ${problems.join('; ')}.`);
            await sleep(200);
            const clip = { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 };
            const shot = await chrome.send('Page.captureScreenshot', card.jpeg ? { format: 'jpeg', quality: 90, clip } : { format: 'png', clip });
            const image = Buffer.from(shot.data, 'base64');
            let bytes = image, kind = 'JPEG, quality 90';
            if (!card.jpeg) {
                const picture = decode(image);
                if (picture.width !== WIDTH || picture.height !== HEIGHT) throw new Error(`${card.name}: drawn at ${picture.width}x${picture.height}.`);
                const palette = quantize(picture);
                bytes = palette.png ?? truecolour(picture);
                kind = palette.png ? `palette of ${palette.entries} from ${palette.colours} colours, ${palette.fills} fills exact` : `truecolour (${palette.fills} fills)`;
            }
            const target = join(out, card.target);
            mkdirSync(dirname(target), { recursive: true });
            writeFileSync(target, bytes);
            console.log(`${card.target}: ${WIDTH}x${HEIGHT}, ${kind}, ${(bytes.length / 1024).toFixed(1)} KB${state.fitted ? `, title ${state.fitted}` : ''}`);
        }
    } finally {
        await chrome.close();
        server.close();
    }
}

await main();
