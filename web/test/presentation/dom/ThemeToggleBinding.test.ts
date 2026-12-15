import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryThemePreferenceStore } from '../../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { InMemoryThemeSurface } from '../../../src/adapters/memory/InMemoryThemeSurface.ts';
import { FollowSystemTheme } from '../../../src/application/usecase/FollowSystemTheme.ts';
import { ResolveTheme } from '../../../src/application/usecase/ResolveTheme.ts';
import { ToggleTheme } from '../../../src/application/usecase/ToggleTheme.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemeToggleBinding } from '../../../src/presentation/dom/ThemeToggleBinding.ts';
import { ThemeToggleViewModel } from '../../../src/presentation/viewmodel/ThemeToggleViewModel.ts';
import { ControllableSystemThemeSource } from '../../fixture/ControllableSystemThemeSource.ts';
import { FakeDocument } from '../../fixture/FakeDocument.ts';
import { FakeElement } from '../../fixture/FakeElement.ts';

function setUp(system = ThemeName.LIGHT) {
    const preferences = new InMemoryThemePreferenceStore();
    const systemTheme = new ControllableSystemThemeSource(system);
    const surface = new InMemoryThemeSurface();
    const viewModel = new ThemeToggleViewModel({
        resolveTheme: new ResolveTheme(preferences, systemTheme),
        toggleTheme: new ToggleTheme(preferences),
        followSystemTheme: new FollowSystemTheme(preferences, systemTheme),
        surface,
    });
    // The static pages deliver the toggle hidden, reading "Dark", without an accessible name.
    const button = new FakeElement('button', new FakeDocument(), { textContent: 'Dark' });
    button.hidden = true;
    return { button, preferences, surface, viewModel };
}

describe('ThemeToggleBinding', () => {
    it('keeps the toggle hidden until the view model resolves the theme', () => {
        const { button, viewModel } = setUp();
        new ThemeToggleBinding(button as never, viewModel).bind();
        assert.equal(button.hidden, true);
        assert.equal(button.textContent, 'Dark');
    });

    it('reveals the toggle, naming the theme it switches to', () => {
        const { button, viewModel } = setUp(ThemeName.DARK);
        new ThemeToggleBinding(button as never, viewModel).bind();
        viewModel.start();
        assert.equal(button.hidden, false);
        assert.equal(button.textContent, 'Light');
        assert.equal(button.getAttribute('aria-label'), 'Switch to light theme');
    });

    it('toggles the theme on a click and saves the choice', () => {
        const { button, preferences, surface, viewModel } = setUp();
        new ThemeToggleBinding(button as never, viewModel).bind();
        viewModel.start();
        button.click();
        assert.equal(surface.theme, ThemeName.DARK);
        assert.equal(preferences.load().choice, ThemeName.DARK);
        assert.equal(button.textContent, 'Light');
        assert.equal(button.getAttribute('aria-label'), 'Switch to light theme');
    });

    it('stops listening once unbound', () => {
        const { button, surface, viewModel } = setUp();
        const unbind = new ThemeToggleBinding(button as never, viewModel).bind();
        viewModel.start();
        unbind();
        button.click();
        assert.equal(surface.theme, ThemeName.LIGHT);
        assert.equal(button.listenerCount('click'), 0);
    });
});
