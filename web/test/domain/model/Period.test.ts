import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { Period } from '../../../src/domain/model/Period.ts';

describe('Period', () => {
    it('is ongoing without an end', () => {
        const period = new Period(CalendarDate.parse('2024-04'));
        assert.equal(period.end, null);
        assert.equal(period.end, null);
        assert.equal(period.start.iso, '2024-04');
    });

    it('holds a start and an end', () => {
        const period = new Period(CalendarDate.parse('2023-12'), CalendarDate.parse('2024-03'));
        assert.notEqual(period.end, null);
        assert.deepEqual([period.start.iso, period.end?.iso], ['2023-12', '2024-03']);
    });

    it('allows a period that starts and ends in the same month or year', () => {
        assert.doesNotThrow(() => new Period(CalendarDate.parse('2022'), CalendarDate.parse('2022')));
        assert.doesNotThrow(() => new Period(CalendarDate.parse('2024-04'), CalendarDate.parse('2024-04')));
        assert.doesNotThrow(() => new Period(CalendarDate.parse('2024-04'), CalendarDate.parse('2024')));
    });

    it('rejects a reversed period', () => {
        assert.throws(() => new Period(CalendarDate.parse('2024-04'), CalendarDate.parse('2024-03')), {
            name: 'RangeError',
            message: 'A period cannot end (2024-03) before it starts (2024-04).',
        });
        assert.throws(() => new Period(CalendarDate.parse('2023'), CalendarDate.parse('2022')), RangeError);
    });

    it('orders by start, then by end, with an ongoing period last', () => {
        const periods = [
            new Period(CalendarDate.parse('2024-04')),
            new Period(CalendarDate.parse('2020'), CalendarDate.parse('2022')),
            new Period(CalendarDate.parse('2022'), CalendarDate.parse('2023')),
            new Period(CalendarDate.parse('2023-12'), CalendarDate.parse('2024-03')),
            new Period(CalendarDate.parse('2022'), CalendarDate.parse('2022')),
            new Period(CalendarDate.parse('2022')),
        ];
        const order = [...periods].sort((a, b) => a.compareTo(b)).map(p => `${p.start.iso}–${p.end?.iso ?? 'now'}`);
        assert.deepEqual(order, ['2020–2022', '2022–2022', '2022–2023', '2022–now', '2023-12–2024-03', '2024-04–now']);
    });

    it('is equal to a period with the same dates', () => {
        assert.equal(new Period(CalendarDate.parse('2020'), CalendarDate.parse('2022')).compareTo(new Period(CalendarDate.parse('2020'), CalendarDate.parse('2022'))), 0);
        assert.equal(new Period(CalendarDate.parse('2024-04')).compareTo(new Period(CalendarDate.parse('2024-04'))), 0);
        assert.notEqual(new Period(CalendarDate.parse('2024-04')).compareTo(new Period(CalendarDate.parse('2024-04'), CalendarDate.parse('2024-05'))), 0);
    });

    it('cannot be changed', () => {
        assert.ok(Object.isFrozen(new Period(CalendarDate.parse('2024-04'))));
    });
});
