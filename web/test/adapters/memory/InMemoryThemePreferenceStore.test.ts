import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';

describe('InMemoryThemePreferenceStore', () => {
    it('starts without a choice', () => {
        assert.ok(!new InMemoryThemePreferenceStore().load().isExplicit);
    });

    it('starts with the preference it is given', () => {
        assert.equal(new InMemoryThemePreferenceStore(ThemePreference.explicit(ThemeName.DARK)).load().choice, ThemeName.DARK);
    });

    it('keeps what it saves', () => {
        const store = new InMemoryThemePreferenceStore();
        store.save(ThemePreference.explicit(ThemeName.LIGHT));
        assert.equal(store.load().choice, ThemeName.LIGHT);
        store.save(ThemePreference.none());
        assert.ok(!store.load().isExplicit);
    });

    it('behaves like blocked storage when not writable', () => {
        const blocked = new InMemoryThemePreferenceStore(ThemePreference.none(), false);
        blocked.save(ThemePreference.explicit(ThemeName.DARK));
        assert.ok(!blocked.load().isExplicit);
    });
});
