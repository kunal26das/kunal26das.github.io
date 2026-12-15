import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ReactElement } from 'react';
import { IslandRegistry } from '../../src/composition/IslandRegistry.ts';
import { Islands } from '../../src/presentation/common/Islands.ts';

/** Stands in for a view: what a factory made, from which input. */
const element = (name: string, input: unknown): ReactElement => ({ name, input }) as unknown as ReactElement;

describe('IslandRegistry', () => {
    it('creates a registered island from its published input, read by the island’s reader', () => {
        const registry = new IslandRegistry().register(Islands.COPY_BUTTON, Islands.copyButtonInput, input => element('copy', input));
        const published = JSON.parse(JSON.stringify(Islands.copyButton({ label: 'Copy', value: 'https://example.com/', copied: 'Copied.' })));
        assert.deepEqual(registry.create(published), { name: 'copy', input: { label: 'Copy', value: 'https://example.com/', copied: 'Copied.' } });
    });

    it('is open to new islands without changing the registry', () => {
        const registry = new IslandRegistry()
            .register('First', () => 1, input => element('first', input))
            .register('Second', props => props, input => element('second', input));
        assert.deepEqual(registry.create({ name: 'Second', props: { a: 1 } }), { name: 'second', input: { a: 1 } });
        assert.deepEqual(registry.create({ name: 'First', props: undefined }), { name: 'first', input: 1 });
    });

    it('creates nothing for a name no island is registered under', () => {
        assert.equal(new IslandRegistry().create({ name: 'Missing', props: undefined }), null);
    });

    it('refuses a second island under the same name', () => {
        const registry = new IslandRegistry().register('Twice', () => null, () => element('a', null));
        assert.throws(() => registry.register('Twice', () => null, () => element('b', null)), { name: 'RangeError', message: 'An island is already registered as "Twice".' });
    });

    it('lets the reader reject input of the wrong shape before any view model is made', () => {
        let made = 0;
        const registry = new IslandRegistry().register(Islands.TABLE_OF_CONTENTS, Islands.tableOfContentsInput, input => {
            made++;
            return element('contents', input);
        });
        assert.throws(() => registry.create({ name: Islands.TABLE_OF_CONTENTS, props: { isCompact: true } }), /Island input "items" must be a list of sections/);
        assert.equal(made, 0);
    });
});
