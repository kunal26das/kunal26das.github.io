import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FigureSet } from '../../../src/domain/model/FigureSet.ts';
import { KeyFigure } from '../../../src/domain/model/KeyFigure.ts';

describe('FigureSet', () => {
    const modules = new KeyFigure('3', 'Gradle modules');
    const screens = new KeyFigure('6', 'screens');

    it('holds supporting figures that read together, with an optional label', () => {
        const set = new FigureSet([modules, screens], 'The rewards programme I owned');
        assert.deepEqual(set.figures, [modules, screens]);
        assert.equal(set.label, 'The rewards programme I owned');
        assert.equal(new FigureSet([modules]).label, null);
        assert.ok(Object.isFrozen(set) && Object.isFrozen(set.figures));
    });

    it('rejects an empty set, a figure twice and a blank label', () => {
        assert.throws(() => new FigureSet([]), { message: 'A set of supporting figures must not be empty.' });
        assert.throws(() => new FigureSet([modules, modules]), { message: 'A set of supporting figures repeats "3".' });
        assert.throws(() => new FigureSet([modules], ''), { message: /Supporting figures label must be non-blank/ });
    });
});
