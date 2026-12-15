import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { DateFormatter } from '../../../src/presentation/common/DateFormatter.ts';

const dates = new DateFormatter();
const date = (iso: string): CalendarDate => CalendarDate.parse(iso);

describe('DateFormatter', () => {
    it('writes a day in full, as the writing index, articles and privacy notice show it', () => {
        assert.equal(dates.full(date('2026-09-09')), '9 September 2026');
        assert.equal(dates.full(date('2026-11-26')), '26 November 2026');
        assert.equal(dates.full(date('2026-07-20')), '20 July 2026');
    });

    it('abbreviates a day, as the homepage lists articles', () => {
        assert.equal(dates.abbreviated(date('2026-09-09')), '9 Sep 2026');
        assert.equal(dates.abbreviated(date('2026-07-20')), '20 Jul 2026');
    });

    it('abbreviates a month, as role dates show it', () => {
        assert.equal(dates.abbreviated(date('2024-04')), 'Apr 2024');
        assert.equal(dates.abbreviated(date('2023-12')), 'Dec 2023');
        assert.equal(dates.abbreviated(date('2024-03')), 'Mar 2024');
        assert.equal(dates.full(date('2026-07')), 'July 2026');
    });

    it('writes a year alone, whichever style', () => {
        assert.equal(dates.abbreviated(date('2022')), '2022');
        assert.equal(dates.full(date('2020')), '2020');
    });

    it('cuts every month to its first three letters', () => {
        const months = Array.from({ length: 12 }, (_, index) => dates.abbreviated(CalendarDate.of(2026, index + 1)));
        assert.deepEqual(months, [
            'Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026',
            'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026',
        ]);
    });

    it('ends an ongoing period with "present"', () => {
        assert.equal(dates.periodEnd(null), 'present');
        assert.equal(dates.periodEnd(date('2024-03')), 'Mar 2024');
        assert.equal(dates.periodEnd(date('2023')), '2023');
    });
});
