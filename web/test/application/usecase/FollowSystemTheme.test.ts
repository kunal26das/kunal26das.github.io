import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { FollowSystemTheme } from '../../../src/application/usecase/FollowSystemTheme.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';
import { ControllableSystemThemeSource } from '../../fixture/ControllableSystemThemeSource.ts';

describe('FollowSystemTheme', () => {
    it('reports each change of the system theme while nothing is saved', () => {
        const system = new ControllableSystemThemeSource(ThemeName.LIGHT);
        const seen: ThemeName[] = [];
        new FollowSystemTheme(new InMemoryThemePreferenceStore(), system).execute(theme => seen.push(theme));
        system.change(ThemeName.DARK);
        system.change(ThemeName.LIGHT);
        assert.deepEqual(seen, [ThemeName.DARK, ThemeName.LIGHT]);
    });

    it('ignores the system while a choice is saved, and follows it again once the choice is gone', () => {
        const store = new InMemoryThemePreferenceStore(ThemePreference.explicit(ThemeName.LIGHT));
        const system = new ControllableSystemThemeSource(ThemeName.LIGHT);
        const seen: ThemeName[] = [];
        new FollowSystemTheme(store, system).execute(theme => seen.push(theme));
        system.change(ThemeName.DARK);
        assert.deepEqual(seen, [], 'a saved choice outranks the system');
        store.save(ThemePreference.none());
        system.change(ThemeName.LIGHT);
        assert.deepEqual(seen, [ThemeName.LIGHT]);
    });

    it('treats an unrecognised stored value, or blocked storage, as no choice', () => {
        const system = new ControllableSystemThemeSource();
        const seen: ThemeName[] = [];
        new FollowSystemTheme(new InMemoryThemePreferenceStore(ThemePreference.fromStoredValue('auto')), system).execute(theme => seen.push(theme));
        new FollowSystemTheme(new InMemoryThemePreferenceStore(ThemePreference.none(), false), system).execute(theme => seen.push(theme));
        system.change(ThemeName.DARK);
        assert.deepEqual(seen, [ThemeName.DARK, ThemeName.DARK]);
    });

    it('stops following when asked', () => {
        const system = new ControllableSystemThemeSource();
        const seen: ThemeName[] = [];
        const stop = new FollowSystemTheme(new InMemoryThemePreferenceStore(), system).execute(theme => seen.push(theme));
        stop();
        system.change(ThemeName.DARK);
        assert.deepEqual(seen, []);
        assert.equal(system.listenerCount, 0);
    });
});
