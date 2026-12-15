import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LocalStorageThemePreferenceStore } from '../../../src/adapters/browser/LocalStorageThemePreferenceStore.ts';
import { ThemeBootScript } from '../../../src/adapters/browser/ThemeBootScript.ts';

/** Runs the script against a fake localStorage and document, returning the data-theme it set, if any. */
const run = (source: string, storage: { getItem(key: string): string | null }): string | undefined => {
    const root = { dataset: {} as Record<string, string> };
    new Function('localStorage', 'document', source)(storage, { documentElement: root });
    return root.dataset['theme'];
};
const stored = (values: Record<string, string>) => ({ getItem: (key: string): string | null => values[key] ?? null });

describe('ThemeBootScript', () => {
    it('is the head script the pages have always run, reading the store’s key', () => {
        assert.equal(
            new ThemeBootScript().source,
            "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
        );
        assert.equal(LocalStorageThemePreferenceStore.KEY, 'theme');
    });

    it('applies a saved light or dark choice to <html data-theme>', () => {
        const source = new ThemeBootScript().source;
        assert.equal(run(source, stored({ theme: 'dark' })), 'dark');
        assert.equal(run(source, stored({ theme: 'light' })), 'light');
    });

    it('leaves the theme to the stylesheet when nothing usable is saved or storage throws', () => {
        const source = new ThemeBootScript().source;
        const nothingUsable: readonly Record<string, string>[] = [{}, { theme: 'auto' }, { theme: 'Dark' }, { other: 'dark' }];
        for (const values of nothingUsable) assert.equal(run(source, stored(values)), undefined);
        assert.doesNotThrow(() => run(source, { getItem: () => { throw new Error('SecurityError'); } }));
    });

    it('rejects a storage key that could break out of the script', () => {
        assert.equal(new ThemeBootScript('site-theme_2').source.includes("getItem('site-theme_2')"), true);
        for (const key of ["x');alert(1);('", 'a b', '']) {
            assert.throws(() => new ThemeBootScript(key), { name: 'RangeError', message: /must be letters, digits/ });
        }
    });
});
