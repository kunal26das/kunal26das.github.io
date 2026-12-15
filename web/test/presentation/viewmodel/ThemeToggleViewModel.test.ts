import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { InMemoryThemeSurface } from '../../../src/adapters/memory/InMemoryThemeSurface.ts';
import { FollowSystemTheme } from '../../../src/application/usecase/FollowSystemTheme.ts';
import { ResolveTheme } from '../../../src/application/usecase/ResolveTheme.ts';
import { ToggleTheme } from '../../../src/application/usecase/ToggleTheme.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';
import { ThemeToggleViewModel } from '../../../src/presentation/viewmodel/ThemeToggleViewModel.ts';
import { ControllableSystemThemeSource } from '../../fixture/ControllableSystemThemeSource.ts';

function setUp(options: { system?: ThemeName; saved?: ThemePreference; writable?: boolean } = {}) {
    const preferences = new InMemoryThemePreferenceStore(options.saved ?? ThemePreference.none(), options.writable ?? true);
    const system = new ControllableSystemThemeSource(options.system ?? ThemeName.LIGHT);
    const surface = new InMemoryThemeSurface();
    const viewModel = new ThemeToggleViewModel({
        resolveTheme: new ResolveTheme(preferences, system),
        toggleTheme: new ToggleTheme(preferences),
        followSystemTheme: new FollowSystemTheme(preferences, system),
        surface,
    });
    return { preferences, system, surface, viewModel };
}

describe('ThemeToggleViewModel', () => {
    it('starts unresolved: hidden, offering dark, and applying nothing (what the build renders)', () => {
        const { surface, viewModel } = setUp({ system: ThemeName.DARK });
        assert.deepEqual(viewModel.state, { hidden: true, label: 'Dark', ariaLabel: 'Switch to dark theme' });
        assert.equal(surface.applications, 0);
    });

    it('resolves the system theme on start, shows it and names the opposite', () => {
        const { surface, viewModel } = setUp({ system: ThemeName.DARK });
        viewModel.start();
        assert.equal(surface.theme, ThemeName.DARK);
        assert.deepEqual(viewModel.state, { hidden: false, label: 'Light', ariaLabel: 'Switch to light theme' });
    });

    it('prefers a saved choice to the system theme', () => {
        const { surface, viewModel } = setUp({ system: ThemeName.DARK, saved: ThemePreference.explicit(ThemeName.LIGHT) });
        viewModel.start();
        assert.equal(surface.theme, ThemeName.LIGHT);
        assert.equal(viewModel.state.label, 'Dark');
    });

    it('switches to the opposite theme and saves it as the choice', () => {
        const { preferences, surface, viewModel } = setUp();
        viewModel.start();
        viewModel.toggle();
        assert.equal(surface.theme, ThemeName.DARK);
        assert.equal(preferences.load().choice, ThemeName.DARK);
        assert.deepEqual(viewModel.state, { hidden: false, label: 'Light', ariaLabel: 'Switch to light theme' });
        viewModel.toggle();
        assert.equal(surface.theme, ThemeName.LIGHT);
        assert.equal(preferences.load().choice, ThemeName.LIGHT);
    });

    it('still switches the page when storage is blocked', () => {
        const { preferences, surface, viewModel } = setUp({ writable: false });
        viewModel.start();
        viewModel.toggle();
        assert.equal(surface.theme, ThemeName.DARK);
        assert.equal(viewModel.state.label, 'Light');
        assert.equal(preferences.load().isExplicit, false);
    });

    it('follows the system theme while nothing is saved', () => {
        const { system, surface, viewModel } = setUp();
        viewModel.start();
        system.change(ThemeName.DARK);
        assert.equal(surface.theme, ThemeName.DARK);
        assert.equal(viewModel.state.label, 'Light');
    });

    it('keeps a saved choice when the system theme changes', () => {
        const { system, surface, viewModel } = setUp();
        viewModel.start();
        viewModel.toggle();
        const applied = surface.applications;
        system.change(ThemeName.LIGHT);
        system.change(ThemeName.DARK);
        assert.equal(surface.applications, applied, 'nothing is applied again');
        assert.equal(surface.theme, ThemeName.DARK);
    });

    it('keeps a choice saved in another tab when the system theme changes', () => {
        const { preferences, system, surface, viewModel } = setUp();
        viewModel.start();
        preferences.save(ThemePreference.explicit(ThemeName.LIGHT));
        system.change(ThemeName.DARK);
        assert.equal(surface.theme, ThemeName.LIGHT, 'the system change is ignored while a choice is saved');
    });

    it('follows the system again, while storage is blocked, after toggling on this page', () => {
        const { system, surface, viewModel } = setUp({ writable: false });
        viewModel.start();
        viewModel.toggle();
        system.change(ThemeName.DARK);
        system.change(ThemeName.LIGHT);
        assert.equal(surface.theme, ThemeName.LIGHT, 'nothing was saved, so the system decides');
    });

    it('treats an unrecognised stored value as no choice', () => {
        const { surface, viewModel } = setUp({ system: ThemeName.DARK, saved: ThemePreference.fromStoredValue('auto') });
        viewModel.start();
        assert.equal(surface.theme, ThemeName.DARK);
    });

    it('stops following the system theme once disposed', () => {
        const { system, viewModel } = setUp();
        viewModel.start();
        assert.equal(system.listenerCount, 1);
        viewModel.dispose();
        assert.equal(system.listenerCount, 0);
    });

    it('resolves the theme first when toggled before it started', () => {
        const { surface, viewModel } = setUp({ system: ThemeName.DARK });
        viewModel.toggle();
        assert.equal(surface.theme, ThemeName.LIGHT);
        assert.equal(viewModel.state.hidden, false);
    });
});
