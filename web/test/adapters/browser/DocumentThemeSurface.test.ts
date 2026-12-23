import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DocumentThemeSurface } from '../../../src/adapters/browser/DocumentThemeSurface.ts';
import { ThemeName } from '../../../src/domain/model/ThemeName.ts';
import { ThemePalette } from '../../../src/presentation/common/ThemePalette.ts';

const palette = new ThemePalette('#aabbcc', '#112233');

class FakeElement {
    readonly attributes = new Map<string, string>();

    setAttribute(name: string, value: string): void {
        this.attributes.set(name, value);
    }
}

/** A document with a root element and two theme-color meta tags (one per colour scheme). */
class FakeDocument {
    readonly documentElement = new FakeElement();
    readonly metas = [new FakeElement(), new FakeElement()];
    readonly selectors: string[] = [];

    querySelectorAll(selector: string): FakeElement[] {
        this.selectors.push(selector);
        return this.metas;
    }
}

describe('DocumentThemeSurface', () => {
    it('sets data-theme on the root and every theme-color tag, in the colour its palette gives the theme', () => {
        const document = new FakeDocument();
        const surface = new DocumentThemeSurface(document as never, palette);
        surface.apply(ThemeName.DARK);
        assert.equal(document.documentElement.attributes.get('data-theme'), 'dark');
        assert.deepEqual(document.metas.map(meta => meta.attributes.get('content')), ['#112233', '#112233']);
        assert.deepEqual(document.selectors, ['meta[name="theme-color"]']);
        surface.apply(ThemeName.LIGHT);
        assert.equal(document.documentElement.attributes.get('data-theme'), 'light');
        assert.deepEqual(document.metas.map(meta => meta.attributes.get('content')), ['#aabbcc', '#aabbcc']);
    });

    it('does nothing without a document or a root element', () => {
        assert.doesNotThrow(() => new DocumentThemeSurface(null, palette).apply(ThemeName.DARK));
        assert.doesNotThrow(() => new DocumentThemeSurface(undefined, palette).apply(ThemeName.DARK));
        assert.doesNotThrow(() => new DocumentThemeSurface({ documentElement: null, querySelectorAll: () => [] } as never, palette).apply(ThemeName.DARK));
    });

    it('does not throw when the document refuses the change', () => {
        const locked = {
            documentElement: {
                setAttribute(): never {
                    throw new Error('NoModificationAllowedError');
                },
            },
            querySelectorAll: () => [],
        };
        assert.doesNotThrow(() => new DocumentThemeSurface(locked as never, palette).apply(ThemeName.LIGHT));
    });
});
