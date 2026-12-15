import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedSectionVisibilitySource } from '../../../src/adapters/memory/FixedSectionVisibilitySource.ts';

describe('FixedSectionVisibilitySource', () => {
    it('never reports without visible sections, like a browser that cannot tell', () => {
        let calls = 0;
        const stop = new FixedSectionVisibilitySource().observe(['experience'], () => calls++);
        stop();
        assert.equal(calls, 0);
    });

    it('reports once which of the requested sections are visible', () => {
        const seen: string[][] = [];
        new FixedSectionVisibilitySource(['projects', 'contact']).observe(['experience', 'projects', 'about'], visible => seen.push([...visible]));
        assert.deepEqual(seen, [['projects']]);
    });
});
