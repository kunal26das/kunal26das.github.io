import { defineConfig } from 'vite';

// The static pages' script: src/entry/static-pages.ts compiled to one classic script with a fixed
// name, dist/static/assets/site.js, which prerender.mjs publishes at /assets/site.js. The games,
// 2048, Involute and the app pages load it with <script defer>, so it is an IIFE, not a module,
// and it has no React plugin: the static pages never load React.
export default defineConfig({
    publicDir: false,
    build: {
        outDir: 'dist/static',
        emptyOutDir: true,
        target: 'es2022',
        lib: {
            entry: 'src/entry/static-pages.ts',
            formats: ['iife'],
            name: 'StaticPages',
            fileName: () => 'assets/site.js',
        },
    },
});
