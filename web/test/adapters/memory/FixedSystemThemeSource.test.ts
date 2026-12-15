import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedSystemThemeSource } from '../../../src/adapters/memory/FixedSystemThemeSource.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';

describe('FixedSystemThemeSource', () => {
    it('reports light unless told otherwise', () => {
        assert.equal(new FixedSystemThemeSource().current(), ThemeName.LIGHT);
        assert.equal(new FixedSystemThemeSource(ThemeName.DARK).current(), ThemeName.DARK);
    });

    it('never reports a change, and can still be unsubscribed', () => {
        const calls: ThemeName[] = [];
        const stop = new FixedSystemThemeSource(ThemeName.DARK).subscribe(theme => calls.push(theme));
        assert.equal(typeof stop, 'function');
        stop();
        assert.deepEqual(calls, []);
    });
});
