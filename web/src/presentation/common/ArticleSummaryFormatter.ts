import type { Article } from '../../domain/model/Article.ts';
import type { DateFormatter } from './DateFormatter.ts';
import type { DateState } from '../viewmodel/state/DateState.ts';

/**
 * How an article's date, reading time and tile read wherever the article is listed or shown: the
 * homepage, the writing index and the article itself. The homepage and the writing index list the
 * articles by one rule, so an article looks the same in both: the short date, and a tile whose
 * tone follows its rank. The article page writes its date in full. The datetime is always the
 * publication day; the text is the date the article shows.
 */
export class ArticleSummaryFormatter {
    /** The newest article's tile: hero rank, in deep sky. */
    static readonly LEAD_TILE = 'rank-hero tone-sky-deep';
    /** Every other article's tile: standard rank, in the sky tint. */
    static readonly TILE = 'tone-sky-tint';

    private readonly dates: DateFormatter;

    constructor(dates: DateFormatter) {
        this.dates = dates;
    }

    /**
     * In both lists, the homepage's and the writing index's: "9 Sep 2026". A date the article shows
     * only to the month or year is written in full ("July 2026"), as there is no day to make room for.
     */
    listDate(article: Article): DateState {
        const shown = article.shownDate;
        return { iso: article.published.iso, label: shown.precision === 'day' ? this.dates.abbreviated(shown) : this.dates.full(shown) };
    }

    /** On the article page: "9 September 2026" or "July 2026". */
    fullDate(article: Article): DateState {
        return { iso: article.published.iso, label: this.dates.full(article.shownDate) };
    }

    /** "5 min read". */
    readingTime(article: Article): string {
        return `${article.readingMinutes} min read`;
    }

    /**
     * The rank and tone classes of an article's tile in a list, newest first, by its position from
     * 0: the newest leads at hero rank in deep sky, and the rest are standard tiles in the sky tint.
     * Sky is the articles' colour.
     */
    tile(position: number): string {
        return position === 0 ? ArticleSummaryFormatter.LEAD_TILE : ArticleSummaryFormatter.TILE;
    }
}
