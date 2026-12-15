import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../../src/domain/model/ThemePreference.ts';

describe('ThemePreference', () => {
    it('without a choice, follows the system theme', () => {
        const none = ThemePreference.none();
        assert.equal(none.choice, null);
        assert.ok(!none.isExplicit);
        assert.equal(none.resolve(ThemeName.DARK), ThemeName.DARK);
        assert.equal(none.resolve(ThemeName.LIGHT), ThemeName.LIGHT);
    });

    it('with an explicit choice, wins over the system theme', () => {
        const light = ThemePreference.explicit(ThemeName.LIGHT);
        assert.ok(light.isExplicit);
        assert.equal(light.choice, ThemeName.LIGHT);
        assert.equal(light.resolve(ThemeName.DARK), ThemeName.LIGHT);
        assert.equal(ThemePreference.explicit(ThemeName.DARK).resolve(ThemeName.LIGHT), ThemeName.DARK);
    });

    it('rejects an explicit choice that is not a theme', () => {
        for (const value of ['dark', null, undefined, {}]) {
            assert.throws(() => ThemePreference.explicit(value as never), { name: 'TypeError' });
        }
    });

    it('reads "light" and "dark" from storage as choices', () => {
        assert.equal(ThemePreference.fromStoredValue('light').choice, ThemeName.LIGHT);
        assert.equal(ThemePreference.fromStoredValue('dark').choice, ThemeName.DARK);
    });

    it('reads any other stored value, or nothing, as no choice', () => {
        for (const value of ['auto', 'Dark', '', 'null', null, undefined, 0]) {
            assert.ok(!ThemePreference.fromStoredValue(value).isExplicit, String(value));
        }
    });

    it('compares by choice', () => {
        assert.equal(ThemePreference.explicit(ThemeName.DARK).choice, ThemePreference.fromStoredValue('dark').choice);
        assert.equal(ThemePreference.none().choice, ThemePreference.fromStoredValue('auto').choice);
        assert.notEqual(ThemePreference.none().choice, ThemePreference.explicit(ThemeName.LIGHT).choice);
        assert.equal(ThemePreference.none(), ThemePreference.none());
        assert.ok(Object.isFrozen(ThemePreference.explicit(ThemeName.DARK)));
    });
});
