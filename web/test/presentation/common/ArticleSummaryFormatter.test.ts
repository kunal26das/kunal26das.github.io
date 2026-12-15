import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CalendarDate } from '../../../src/domain/model/CalendarDate.ts';
import { ArticleSummaryFormatter } from '../../../src/presentation/common/ArticleSummaryFormatter.ts';
import { DateFormatter } from '../../../src/presentation/common/DateFormatter.ts';
import { ArticleFixture } from '../../fixture/ArticleFixture.ts';

const summaries = new ArticleSummaryFormatter(new DateFormatter());
const day = ArticleFixture.article({ published: CalendarDate.parse('2026-09-09'), readingMinutes: 5 });
const month = ArticleFixture.article({ published: CalendarDate.parse('2026-07-20'), datePrecision: 'month' });

describe('ArticleSummaryFormatter', () => {
    it('abbreviates a day in both lists, and writes a coarser shown date in full', () => {
        assert.deepEqual(summaries.listDate(day), { iso: '2026-09-09', label: '9 Sep 2026' });
        assert.deepEqual(summaries.listDate(month), { iso: '2026-07-20', label: 'July 2026' });
    });

    it('writes the date in full on the article page', () => {
        assert.deepEqual(summaries.fullDate(day), { iso: '2026-09-09', label: '9 September 2026' });
        assert.deepEqual(summaries.fullDate(month), { iso: '2026-07-20', label: 'July 2026' });
    });

    it('keeps the publication day as the machine-readable date, whatever the article shows', () => {
        assert.equal(summaries.fullDate(month).iso, '2026-07-20');
    });

    it('states the reading time in minutes', () => {
        assert.equal(summaries.readingTime(day), '5 min read');
    });

    it('ranks and tones a tile by its place in the list: the newest at hero rank in deep sky, the rest in the sky tint', () => {
        assert.deepEqual([0, 1, 2, 3, 7].map(position => summaries.tile(position)), [
            'rank-hero tone-sky-deep', 'tone-sky-tint', 'tone-sky-tint', 'tone-sky-tint', 'tone-sky-tint',
        ]);
    });
});
