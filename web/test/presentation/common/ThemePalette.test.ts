import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePalette } from '../../../src/presentation/common/ThemePalette.ts';

/** site/assets/site.css, the design system's tokens. */
const stylesheet = readFileSync(new URL('../../../../site/assets/site.css', import.meta.url), 'utf8');

/** The --paper colours a stylesheet block declares. */
const paperIn = (css: string): string[] => [...css.matchAll(/--paper:\s*(#[0-9a-fA-F]{6})\s*;/g)].map(match => (match[1] ?? '').toLowerCase());

describe('ThemePalette', () => {
    it('gives each theme its colour', () => {
        const palette = new ThemePalette('#aabbcc', '#112233');
        assert.equal(palette.themeColor(ThemeName.LIGHT), '#aabbcc');
        assert.equal(palette.themeColor(ThemeName.DARK), '#112233');
        assert.ok(Object.isFrozen(palette));
    });

    it('matches the --paper colour site.css gives each theme, so the browser chrome follows a palette change', () => {
        const [light, ...dark] = paperIn(stylesheet);
        assert.equal(light, ThemePalette.SITE.light, 'the first --paper is the light theme’s, on :root');
        assert.ok(dark.length >= 2, 'site.css sets the dark --paper for the system dark scheme and for data-theme="dark"');
        for (const color of dark) assert.equal(color, ThemePalette.SITE.dark);
        assert.match(stylesheet, /:root\[data-theme="dark"\][^{]*\{[^}]*--paper:\s*#0b0e2a/);
    });

    it('rejects anything but a lowercase #rrggbb colour', () => {
        for (const color of ['#FFF', 'red', '#12345', '#ABCDEF', '']) {
            assert.throws(() => new ThemePalette(color, '#0b0e2a'), { name: 'RangeError', message: /light theme colour must be a lowercase #rrggbb colour/ });
        }
    });
});
