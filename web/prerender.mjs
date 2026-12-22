// Writes every page of the web source to static HTML in dist/site/, with the client bundle, the
// static pages' script (/assets/site.js) and feed.xml, which scripts/build.py merges into the
// published site. Run through `npm run build` after the three Vite builds. The HTML itself comes
// from the server build (src/composition/ServerComposition.tsx and PageRenderer.tsx, which are typed
// and tested); this script only reads the build's outputs and writes files.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

class Prerender {
    static #here = dirname(fileURLToPath(import.meta.url));
    static CLIENT = join(Prerender.#here, 'dist/client');
    static STATIC_PAGES = join(Prerender.#here, 'dist/static/assets/site.js');
    static SERVER = join(Prerender.#here, 'dist/server/server.js');
    static OUT = join(Prerender.#here, 'dist/site');
    static SITE_ROOT = join(Prerender.#here, '..', 'site');
    static ENTRY = 'src/entry/client.tsx';

    /** The client entry's address and every chunk it imports, for <link rel="modulepreload">. */
    async clientScript() {
        const manifest = JSON.parse(await readFile(join(Prerender.CLIENT, '.vite/manifest.json'), 'utf8'));
        const entry = manifest[Prerender.ENTRY];
        if (!entry?.isEntry) throw new Error('The client entry is missing from the Vite manifest.');
        const preloads = [];
        this.#collectImports(manifest, Prerender.ENTRY, preloads);
        return { entry: `/${entry.file}`, preloads };
    }

    /** Depth first, in import order: each chunk, then the chunks it imports. */
    #collectImports(manifest, key, preloads) {
        for (const imported of manifest[key].imports ?? []) {
            const file = `/${manifest[imported].file}`;
            if (preloads.includes(file)) continue;
            preloads.push(file);
            this.#collectImports(manifest, imported, preloads);
        }
    }

    /** Each stylesheet's content fingerprint, so a changed stylesheet is never served from cache. */
    async stylesheetVersions(routes) {
        const versions = new Map();
        for (const href of new Set(routes.flatMap(route => route.styles))) {
            const bytes = await readFile(join(Prerender.SITE_ROOT, href));
            versions.set(href, createHash('sha256').update(bytes).digest('hex').slice(0, 10));
        }
        return versions;
    }

    async run() {
        const { server } = await import(Prerender.SERVER);
        const { entry, preloads } = await this.clientScript();
        const versions = await this.stylesheetVersions(server.routes);
        const version = href => `${href}?v=${versions.get(href)}`;
        await rm(Prerender.OUT, { recursive: true, force: true });
        for (const route of server.routes) {
            const target = join(Prerender.OUT, route.file);
            await mkdir(dirname(target), { recursive: true });
            await writeFile(target, server.render(route, { entry, preloads, version }));
        }
        await cp(join(Prerender.CLIENT, 'assets'), join(Prerender.OUT, 'assets'), { recursive: true });
        await cp(Prerender.STATIC_PAGES, join(Prerender.OUT, 'assets/site.js'));
        await writeFile(join(Prerender.OUT, 'feed.xml'), server.feed());
        console.log(`Pre-rendered ${server.routes.length} pages, feed.xml and assets/site.js into web/dist/site`);
    }
}

await new Prerender().run();
