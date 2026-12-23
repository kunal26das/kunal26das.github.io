import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ColourFamily } from '../../../src/domain/model/ColourFamily.ts';

describe('ColourFamily', () => {
    it('has the six employer families, named as the design names them, and no colours of its own', () => {
        assert.deepEqual(ColourFamily.ALL.map(family => family.name), ['cobalt', 'violet', 'emerald', 'pink', 'teal', 'magenta']);
        assert.deepEqual([
            ColourFamily.COBALT, ColourFamily.VIOLET, ColourFamily.EMERALD, ColourFamily.PINK, ColourFamily.TEAL, ColourFamily.MAGENTA,
        ], ColourFamily.ALL);
        assert.ok(ColourFamily.ALL.every(family => Object.isFrozen(family)) && Object.isFrozen(ColourFamily.ALL));
        assert.deepEqual(Object.keys(ColourFamily.PINK), ['name'], 'how a family looks is the stylesheet’s business');
    });

    it('reads each name as the one instance of that family', () => {
        assert.equal(ColourFamily.parse('cobalt', 'Family'), ColourFamily.COBALT);
        assert.equal(ColourFamily.parse('emerald', 'Family'), ColourFamily.EMERALD);
        assert.equal(ColourFamily.parse('magenta', 'Family'), ColourFamily.MAGENTA);
    });

    it('rejects sky, which belongs to no employer, and any other name, naming the field', () => {
        for (const name of ['sky', 'lime', 'navy', 'Cobalt', '', 'amber']) {
            assert.throws(() => ColourFamily.parse(name, 'Role "acme" colour family'), {
                name: 'RangeError',
                message: `Role "acme" colour family must be one of cobalt, violet, emerald, pink, teal, magenta, not "${name}".`,
            }, name);
        }
    });
});
