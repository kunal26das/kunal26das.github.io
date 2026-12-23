import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PlatformLayer } from '../../../src/domain/model/PlatformLayer.ts';

describe('PlatformLayer', () => {
    it('holds where its evidence is, its name, the figure that proves it and whether Kunal built or runs it', () => {
        const layer = new PlatformLayer('licious-release', 'Release train', 'Every Android release and hotfix, 8.37.0 to 8.82.0', 'ran');
        assert.deepEqual(
            [layer.evidenceId, layer.name, layer.proof, layer.work],
            ['licious-release', 'Release train', 'Every Android release and hotfix, 8.37.0 to 8.82.0', 'ran'],
        );
        assert.equal(new PlatformLayer('licious-build', 'Build', 'Every Gradle script', 'built').work, 'built');
        assert.ok(Object.isFrozen(layer));
    });

    it('rejects evidence that cannot be linked to and blank text', () => {
        assert.throws(() => new PlatformLayer('#licious-release', 'Release train', 'Every release', 'ran'), { message: /evidence id must be an anchor id/ });
        assert.throws(() => new PlatformLayer('licious-build', '', 'Every script', 'built'), { message: /"licious-build" name must be non-blank/ });
        assert.throws(() => new PlatformLayer('licious-build', 'Build', '', 'built'), { message: /"licious-build" proof must be non-blank/ });
    });

    it('rejects work that is neither built nor ran: every layer on the stack is Kunal’s', () => {
        for (const work of ['owned', 'Built', '', undefined]) {
            assert.throws(() => new PlatformLayer('licious-build', 'Build', 'Every script', work as 'built'), { message: /"licious-build" work must be "built" or "ran"/ }, String(work));
        }
    });
});
