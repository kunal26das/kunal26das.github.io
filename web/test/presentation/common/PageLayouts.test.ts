import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';
import { PageLayouts } from '../../../src/presentation/common/PageLayouts.ts';

const layouts = { HOME: PageLayouts.HOME, WRITING: PageLayouts.WRITING, READING: PageLayouts.READING, NOT_FOUND: PageLayouts.NOT_FOUND };

describe('PageLayouts', () => {
    it('loads the shared stylesheet first, then each kind of page’s own', () => {
        assert.deepEqual(PageLayouts.HOME, { styles: ['/assets/site.css', '/assets/home.css'], bodyClass: 'home-page' });
        assert.deepEqual(PageLayouts.WRITING, { styles: ['/assets/site.css', '/assets/writing.css'], bodyClass: undefined });
        assert.deepEqual(PageLayouts.READING, { styles: ['/assets/site.css'], bodyClass: undefined });
        assert.deepEqual(PageLayouts.NOT_FOUND, { styles: ['/assets/site.css', '/assets/writing.css'], bodyClass: undefined });
    });

    it('names only stylesheets that exist in site/', () => {
        for (const [name, layout] of Object.entries(layouts)) {
            for (const href of layout.styles) assert.ok(existsSync(new URL(`../../../../site${href}`, import.meta.url)), `${name}: ${href}`);
            assert.ok(Object.isFrozen(layout) && Object.isFrozen(layout.styles), name);
        }
    });
});
