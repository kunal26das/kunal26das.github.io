import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PlatformLayer } from '../../../src/domain/model/PlatformLayer.ts';
import { PlatformStack } from '../../../src/domain/model/PlatformStack.ts';

describe('PlatformStack', () => {
    const release = new PlatformLayer('licious-release', 'Release train', 'Every release', 'ran');
    const build = new PlatformLayer('licious-build', 'Build', 'Every Gradle script', 'built');

    it('holds features, layers from the top down and runtimes, in order', () => {
        const stack = new PlatformStack(['Home', 'Cart'], [release, build], ['Android', 'iOS', 'React Native']);
        assert.deepEqual(stack.features, ['Home', 'Cart']);
        assert.deepEqual(stack.layers.map(layer => layer.name), ['Release train', 'Build']);
        assert.deepEqual(stack.runtimes, ['Android', 'iOS', 'React Native']);
        assert.ok(Object.isFrozen(stack) && Object.isFrozen(stack.layers) && Object.isFrozen(stack.features));
    });

    it('rejects an empty part of the stack', () => {
        assert.throws(() => new PlatformStack([], [release], ['Android']), { message: 'Platform stack features must not be empty.' });
        assert.throws(() => new PlatformStack(['Home'], [], ['Android']), { message: 'Platform stack layers must not be empty.' });
        assert.throws(() => new PlatformStack(['Home'], [release], []), { message: 'Platform stack runtimes must not be empty.' });
    });

    it('rejects two layers with the same evidence and repeated names', () => {
        const twin = new PlatformLayer('licious-release', 'Hotfixes', 'Every hotfix', 'ran');
        assert.throws(() => new PlatformStack(['Home'], [release, twin], ['Android']), { message: 'Platform stack layer evidence ids repeats "licious-release".' });
        assert.throws(() => new PlatformStack(['Home', 'Home'], [release], ['Android']), RangeError);
        assert.throws(() => new PlatformStack(['Home'], [release], ['iOS', 'iOS']), RangeError);
    });
});
