import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, sep } from 'node:path';

/**
 * Serves a built site folder over HTTP on 127.0.0.1 and a free port, as GitHub Pages would: a
 * folder's address serves its index.html, and a missing address the site's 404.html with status 404.
 */
export class StaticSiteServer {
    private static readonly TYPES: ReadonlyMap<string, string> = new Map([
        ['.html', 'text/html; charset=utf-8'], ['.css', 'text/css; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
        ['.mjs', 'text/javascript; charset=utf-8'], ['.json', 'application/json'], ['.webmanifest', 'application/manifest+json'],
        ['.xml', 'application/xml'], ['.svg', 'image/svg+xml'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'],
        ['.ico', 'image/x-icon'], ['.woff2', 'font/woff2'], ['.wasm', 'application/wasm'], ['.txt', 'text/plain; charset=utf-8'],
    ]);

    /** The server's origin, such as http://127.0.0.1:53817. */
    readonly origin: string;
    private readonly server: Server;

    private constructor(server: Server) {
        this.server = server;
        this.origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    }

    static async start(root: string): Promise<StaticSiteServer> {
        if (!existsSync(join(root, 'index.html'))) throw new Error(`${root} holds no built site; run python3 scripts/build.py first.`);
        const server = createServer((request, response) => {
            const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
            const file = StaticSiteServer.resolve(root, path);
            const found = file !== null;
            const served = file ?? join(root, '404.html');
            response.writeHead(found ? 200 : 404, { 'content-type': StaticSiteServer.TYPES.get(extname(served)) ?? 'application/octet-stream' });
            createReadStream(served).pipe(response);
        });
        await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
        return new StaticSiteServer(server);
    }

    async stop(): Promise<void> {
        await new Promise<void>(resolve => this.server.close(() => resolve()));
    }

    /** The file an address serves, or null when the site has none; never a file outside the root. */
    private static resolve(root: string, path: string): string | null {
        const candidate = normalize(join(root, path));
        if (candidate !== root && !candidate.startsWith(root.endsWith(sep) ? root : `${root}${sep}`)) return null;
        if (!existsSync(candidate)) return null;
        if (statSync(candidate).isDirectory()) {
            const index = join(candidate, 'index.html');
            return existsSync(index) ? index : null;
        }
        return candidate;
    }
}
