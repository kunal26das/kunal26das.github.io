import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

/**
 * Headless Chrome driven over the DevTools protocol, with Node's own WebSocket, so the smoke check
 * needs no browser-automation package. It finds Chrome or Chromium at CHROME_PATH or the usual
 * places, and records the console errors, warnings and uncaught exceptions of each page it opens.
 */
export class ChromeSession {
    private static readonly MAC = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'];
    private static readonly COMMANDS = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

    /** Console errors and warnings and uncaught exceptions since the last open(). */
    readonly problems: string[] = [];
    private readonly browser: ChildProcess;
    private readonly socket: WebSocket;
    private readonly profile: string;
    private readonly pending = new Map<number, (message: { readonly result?: unknown; readonly error?: { readonly message: string } }) => void>();
    private readonly events: ((message: { readonly method: string; readonly params: Record<string, unknown> }) => void)[] = [];
    private sequence = 0;

    private constructor(browser: ChildProcess, socket: WebSocket, profile: string) {
        this.browser = browser;
        this.socket = socket;
        this.profile = profile;
        socket.addEventListener('message', event => {
            const message = JSON.parse(String(event.data)) as { id?: number; method?: string; params?: Record<string, unknown>; result?: unknown; error?: { message: string } };
            if (message.id !== undefined) {
                this.pending.get(message.id)?.(message);
                this.pending.delete(message.id);
            } else if (message.method !== undefined) {
                for (const listener of this.events) listener({ method: message.method, params: message.params ?? {} });
            }
        });
        this.events.push(message => this.record(message));
    }

    /** The Chrome or Chromium to run: CHROME_PATH, the macOS applications, or the first on the PATH. */
    static executable(): string {
        const configured = process.env['CHROME_PATH'];
        if (configured !== undefined && configured !== '') return configured;
        for (const path of ChromeSession.MAC) if (existsSync(path)) return path;
        for (const folder of (process.env['PATH'] ?? '').split(delimiter)) {
            for (const command of ChromeSession.COMMANDS) if (existsSync(join(folder, command))) return join(folder, command);
        }
        throw new Error('No Chrome or Chromium found; install one or set CHROME_PATH to its executable.');
    }

    static async launch(): Promise<ChromeSession> {
        const profile = mkdtempSync(join(tmpdir(), 'web-smoke-'));
        const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`];
        // CI runners may not allow Chrome's sandbox; the check only ever loads the local build.
        if (process.platform === 'linux' && process.env['CI'] !== undefined) flags.push('--no-sandbox');
        const browser = spawn(ChromeSession.executable(), [...flags, 'about:blank'], { stdio: 'ignore' });
        let port: string | undefined;
        for (let attempt = 0; attempt < 200 && port === undefined; attempt++) {
            try {
                port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]?.trim();
            } catch {
                await ChromeSession.sleep(100);
            }
        }
        if (port === undefined || port === '') throw new Error('Chrome did not report its DevTools port.');
        let page: { readonly webSocketDebuggerUrl: string } | undefined;
        for (let attempt = 0; attempt < 100 && page === undefined; attempt++) {
            try {
                const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json() as { type: string; webSocketDebuggerUrl: string }[];
                page = targets.find(target => target.type === 'page');
            } catch {
                // Chrome is still starting.
            }
            if (page === undefined) await ChromeSession.sleep(100);
        }
        if (page === undefined) throw new Error('Chrome opened no page to drive.');
        const socket = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => {
            socket.addEventListener('open', resolve, { once: true });
            socket.addEventListener('error', reject, { once: true });
        });
        const session = new ChromeSession(browser, socket, profile);
        for (const domain of ['Page', 'Runtime', 'Log']) await session.send(`${domain}.enable`);
        await session.send('Emulation.setFocusEmulationEnabled', { enabled: true });
        return session;
    }

    async send(method: string, params: Record<string, unknown> = {}): Promise<unknown> {
        const id = ++this.sequence;
        const reply = new Promise<{ readonly result?: unknown; readonly error?: { readonly message: string } }>(resolve => this.pending.set(id, resolve));
        this.socket.send(JSON.stringify({ id, method, params }));
        const message = await reply;
        if (message.error !== undefined) throw new Error(`${method}: ${message.error.message}`);
        return message.result;
    }

    /** The value of an expression evaluated in the page, awaiting a promise. */
    async evaluate<T>(expression: string): Promise<T> {
        const result = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }) as { result: { value: T }; exceptionDetails?: { text: string } };
        if (result.exceptionDetails !== undefined) throw new Error(`${expression}: ${result.exceptionDetails.text}`);
        return result.result.value;
    }

    /** Opens a page at a window width and system colour scheme, then waits for it to load and hydrate. */
    async open(url: string, options: { readonly width?: number; readonly scheme?: 'light' | 'dark' } = {}): Promise<void> {
        const width = options.width ?? 1280;
        await this.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 });
        await this.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: options.scheme ?? 'light' }] });
        this.problems.length = 0;
        const loaded = new Promise<void>(resolve => {
            const listener = (message: { readonly method: string }): void => {
                if (message.method !== 'Page.loadEventFired') return;
                this.events.splice(this.events.indexOf(listener), 1);
                resolve();
            };
            this.events.push(listener);
        });
        await this.send('Page.navigate', { url });
        await loaded;
        await ChromeSession.sleep(600);
    }

    /** Clicks the middle of the first element the selector matches. */
    async click(selector: string): Promise<void> {
        const box = await this.evaluate<{ x: number; y: number } | null>(`(() => { const box = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null; })()`);
        if (box === null) throw new Error(`Nothing matches ${selector}.`);
        for (const type of ['mousePressed', 'mouseReleased']) await this.send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
        await ChromeSession.sleep(250);
    }

    /** Clicks a point of the window with the mouse. */
    async clickAt(point: { readonly x: number; readonly y: number }): Promise<void> {
        for (const type of ['mousePressed', 'mouseReleased']) await this.send('Input.dispatchMouseEvent', { type, x: point.x, y: point.y, button: 'left', clickCount: 1 });
        await ChromeSession.sleep(250);
    }

    /** Taps a point of the window with a finger, as on a phone. */
    async tap(point: { readonly x: number; readonly y: number }): Promise<void> {
        await this.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] });
        await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await ChromeSession.sleep(250);
        await this.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }

    async pressEscape(): Promise<void> {
        for (const type of ['keyDown', 'keyUp']) await this.send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
        await ChromeSession.sleep(200);
    }

    async close(): Promise<void> {
        this.socket.close();
        this.browser.kill();
        await ChromeSession.sleep(200);
        rmSync(this.profile, { recursive: true, force: true });
    }

    static async sleep(milliseconds: number): Promise<void> {
        await new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    private record(message: { readonly method: string; readonly params: Record<string, unknown> }): void {
        const params = message.params as {
            type?: string; args?: { value?: unknown; description?: string }[];
            exceptionDetails?: { text?: string; exception?: { description?: string } };
            entry?: { level?: string; text?: string; url?: string };
        };
        if (message.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(params.type ?? '')) {
            this.problems.push(`console.${params.type}: ${(params.args ?? []).map(arg => String(arg.value ?? arg.description ?? '')).join(' ')}`);
        } else if (message.method === 'Runtime.exceptionThrown') {
            this.problems.push(`uncaught: ${params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text ?? ''}`);
        } else if (message.method === 'Log.entryAdded' && ['error', 'warning'].includes(params.entry?.level ?? '')) {
            this.problems.push(`${params.entry?.level}: ${params.entry?.text ?? ''} ${params.entry?.url ?? ''}`.trim());
        }
    }
}
