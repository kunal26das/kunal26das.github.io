import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryThemeSurface } from '../../../src/adapters/memory/InMemoryThemeSurface.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';

describe('InMemoryThemeSurface', () => {
    it('shows nothing until a theme is applied', () => {
        const surface = new InMemoryThemeSurface();
        assert.equal(surface.theme, null);
        assert.equal(surface.applications, 0);
    });

    it('remembers the theme applied last and counts applications', () => {
        const surface = new InMemoryThemeSurface();
        surface.apply(ThemeName.DARK);
        surface.apply(ThemeName.LIGHT);
        assert.equal(surface.theme, ThemeName.LIGHT);
        assert.equal(surface.applications, 2);
    });
});
