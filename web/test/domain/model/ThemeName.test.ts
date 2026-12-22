import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';

describe('ThemeName', () => {
    it('has exactly two themes with the contract’s names, and no colours of its own', () => {
        assert.equal(ThemeName.LIGHT.value, 'light');
        assert.equal(ThemeName.DARK.value, 'dark');
        assert.ok(Object.isFrozen(ThemeName.LIGHT) && Object.isFrozen(ThemeName.DARK));
        assert.deepEqual(Object.keys(ThemeName.DARK), ['value'], 'how a theme looks is the presentation’s ThemePalette');
    });

    it('reads the two names as the same instances', () => {
        assert.equal(ThemeName.tryParse('light'), ThemeName.LIGHT);
        assert.equal(ThemeName.tryParse('dark'), ThemeName.DARK);
    });

    it('rejects unknown theme names', () => {
        for (const value of ['auto', 'Dark', 'LIGHT', '', ' dark', 'system', 'paper', 'terminal', null, undefined, 1, {}]) {
            assert.equal(ThemeName.tryParse(value), null, String(value));
        }
    });

    it('knows its opposite, the theme the toggle switches to', () => {
        assert.equal(ThemeName.LIGHT.opposite, ThemeName.DARK);
        assert.equal(ThemeName.DARK.opposite, ThemeName.LIGHT);
        assert.ok(ThemeName.DARK.isDark && !ThemeName.LIGHT.isDark);
    });
});
