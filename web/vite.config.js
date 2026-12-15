import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Two builds share this config:
//   vite build                            -> dist/client: the small hydration bundle for interactive islands
//   vite build --ssr src/entry/server.tsx -> dist/server: the renderer prerender.mjs uses to write static HTML
// The static pages' script has its own config (vite.static.config.js) because it must not contain React.
// Stylesheets are not bundled. They live in site/assets/ so the static (non-React) pages share them.
export default defineConfig({
    plugins: [react()],
    publicDir: false,
    build: {
        outDir: 'dist/client',
        assetsDir: 'assets/js',
        manifest: true,
        emptyOutDir: true,
        target: 'es2022',
        rolldownOptions: {
            input: 'src/entry/client.tsx',
        },
    },
});
