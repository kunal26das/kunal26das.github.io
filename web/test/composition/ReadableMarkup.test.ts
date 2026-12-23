import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ReadableMarkup } from '../../src/composition/ReadableMarkup.ts';

const markup = new ReadableMarkup();

describe('ReadableMarkup', () => {
    it('puts each block-level tag on a line of its own, and leaves inline tags where they are', () => {
        assert.equal(
            markup.format('<!DOCTYPE html>\n<html lang="en"><head><title>T</title><meta charSet="utf-8"/></head><body><main><p>A <a href="/">link</a> and <strong>more</strong>.</p><ul><li>One</li></ul></main></body></html>'),
            '<!DOCTYPE html>\n<html lang="en">\n<head>\n<title>T</title>\n<meta charSet="utf-8"/></head>\n<body>\n<main>\n<p>A <a href="/">link</a> and <strong>more</strong>.</p>\n<ul>\n<li>One</li></ul></main></body></html>',
        );
    });

    it('leaves the first tag of the document where it is', () => {
        assert.equal(markup.format('<p>One</p><p>Two</p>'), '<p>One</p>\n<p>Two</p>');
    });

    it('keeps an island exactly as rendered, nested divs and all, so hydration matches it', () => {
        const island = '<div data-island="SiteHeader" data-props="{}" style="display:contents"><header class="site-header"><div class="shell"><nav><a href="/">Home</a></nav></div></header></div>';
        assert.equal(markup.format(`<main>${island}<p>After</p></main>`), `<main>\n${island}\n<p>After</p></main>`, 'the wrapper starts a line; nothing inside it moves');
    });

    it('keeps the whitespace inside <pre> blocks', () => {
        const pre = '<pre><code>line one\n<div>not a block here</div>\n</code></pre>';
        assert.equal(markup.format(`<article><p>Code:</p>${pre}</article>`), `<article>\n<p>Code:</p>\n${pre}</article>`);
    });

    it('protects each island from just after its opening "<" to the end of its closing </div>, and each <pre> to its end', () => {
        const html = '<p>x</p><div data-island="A"><div>in</div></div><pre>keep</pre>';
        const islandStart = html.indexOf('<div data-island');
        const preStart = html.indexOf('<pre>');
        assert.deepEqual(markup.protectedRanges(html), [
            [islandStart + 1, preStart],
            [preStart + 1, html.length],
        ]);
    });

    it('protects nothing for an island whose wrapper never closes', () => {
        assert.deepEqual(markup.protectedRanges('<div data-island="A"><div>open'), []);
    });
});
