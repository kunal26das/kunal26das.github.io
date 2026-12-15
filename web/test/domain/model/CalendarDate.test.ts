import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';

describe('CalendarDate', () => {
    it('reads a year, a month or a day, exposing its parts without formatting them', () => {
        const year = CalendarDate.parse('2022');
        assert.deepEqual([year.year, year.month, year.day, year.precision], [2022, null, null, 'year']);
        const month = CalendarDate.parse('2024-04');
        assert.deepEqual([month.year, month.month, month.day, month.precision], [2024, 4, null, 'month']);
        const day = CalendarDate.parse('2026-09-09');
        assert.deepEqual([day.year, day.month, day.day, day.precision], [2026, 9, 9, 'day']);
    });

    it('gives back the ISO form it was written in', () => {
        for (const iso of ['2022', '2024-04', '2026-09-09', '2026-07-20']) {
            assert.equal(CalendarDate.parse(iso).iso, iso);
        }
        assert.equal(CalendarDate.of(2024, 3, 1).iso, '2024-03-01');
    });

    it('rejects text that is not YYYY, YYYY-MM or YYYY-MM-DD', () => {
        for (const value of ['', '24', '2024-4', '2024-04-1', 'April 2024', '2024/04', '2024-04-01T00:00', ' 2024', null]) {
            assert.throws(() => CalendarDate.parse(value as never), { name: 'RangeError', message: /is not a date in the form/ });
        }
    });

    it('rejects months and days that do not exist', () => {
        for (const value of ['2024-00', '2024-13', '2024-04-00', '2024-04-31', '2024-02-30', '2023-02-29', '1900-02-29']) {
            assert.throws(() => CalendarDate.parse(value), RangeError, value);
        }
    });

    it('accepts leap days in leap years', () => {
        assert.equal(CalendarDate.parse('2024-02-29').day, 29);
        assert.equal(CalendarDate.parse('2000-02-29').day, 29);
    });

    it('rejects impossible parts given directly', () => {
        assert.throws(() => CalendarDate.of(999), { message: '999 is not a four-digit year.' });
        assert.throws(() => CalendarDate.of(10000), RangeError);
        assert.throws(() => CalendarDate.of(2024.5), RangeError);
        assert.throws(() => CalendarDate.of(2024, null, 3), { message: /needs a month/ });
        assert.throws(() => CalendarDate.of(2024, 1.5), RangeError);
        assert.throws(() => CalendarDate.of(2024, 2, 1.5), RangeError);
    });

    it('orders dates chronologically', () => {
        const sorted = ['2026-09-09', '2020', '2024-04', '2026-07-20', '2023-12', '2022']
            .map(iso => CalendarDate.parse(iso))
            .sort((a, b) => a.compareTo(b))
            .map(date => date.iso);
        assert.deepEqual(sorted, ['2020', '2022', '2023-12', '2024-04', '2026-07-20', '2026-09-09']);
    });

    it('orders a day before its month and a month before its year when they start together', () => {
        const day = CalendarDate.parse('2024-01-01');
        const month = CalendarDate.parse('2024-01');
        const year = CalendarDate.parse('2024');
        assert.ok(day.compareTo(month) < 0 && month.compareTo(year) < 0);
        assert.ok(year.compareTo(month) > 0 && month.compareTo(day) > 0);
        assert.ok(CalendarDate.parse('2023-12').compareTo(year) < 0);
    });

    it('orders the same span as equal, and different precisions of one start apart', () => {
        assert.equal(CalendarDate.parse('2024-04').compareTo(CalendarDate.of(2024, 4)), 0);
        assert.notEqual(CalendarDate.parse('2024-04').compareTo(CalendarDate.parse('2024-04-01')), 0);
        assert.notEqual(CalendarDate.parse('2024').compareTo(CalendarDate.parse('2024-01')), 0);
    });

    it('can be known less precisely, never more', () => {
        const day = CalendarDate.parse('2026-07-20');
        assert.equal(day.truncated('month').iso, '2026-07');
        assert.equal(day.truncated('year').iso, '2026');
        assert.equal(day.truncated('day'), day);
        assert.equal(CalendarDate.parse('2026-07').truncated('day').iso, '2026-07');
        assert.equal(CalendarDate.parse('2026').truncated('month').iso, '2026');
    });

    it('knows when one date ends before another begins', () => {
        assert.ok(CalendarDate.parse('2024-03').endsBefore(CalendarDate.parse('2024-04')));
        assert.ok(CalendarDate.parse('2023').endsBefore(CalendarDate.parse('2024-01-01')));
        assert.ok(!CalendarDate.parse('2024').endsBefore(CalendarDate.parse('2024-04')));
        assert.ok(!CalendarDate.parse('2024-04').endsBefore(CalendarDate.parse('2024-04-30')));
        assert.ok(CalendarDate.parse('2024-02').endsBefore(CalendarDate.parse('2024-03-01')));
    });

    it('cannot be changed', () => {
        const date = CalendarDate.parse('2024-04');
        assert.ok(Object.isFrozen(date));
        assert.throws(() => {
            (date as { year: number }).year = 2025;
        }, TypeError);
    });
});
