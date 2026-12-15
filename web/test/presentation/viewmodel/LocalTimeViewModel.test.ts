import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedClock } from '../../../src/adapters/memory/FixedClock.ts';
import { FigureFit } from '../../../src/presentation/common/FigureFit.ts';
import { LocalTimeFormatter } from '../../../src/presentation/common/LocalTimeFormatter.ts';
import { LocalTimeViewModel } from '../../../src/presentation/viewmodel/LocalTimeViewModel.ts';

const bengaluru = { city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } };
/** 17:34 UTC on 27 November 2026: 23:04 in Bengaluru. */
const EVENING = Date.UTC(2026, 10, 27, 17, 34, 12);
const tools = { formatter: new LocalTimeFormatter(), fits: new FigureFit() };

describe('LocalTimeViewModel', () => {
    it('starts with what the build renders and a page without JavaScript keeps: the city, the offset and the zone’s name', () => {
        const viewModel = new LocalTimeViewModel(new FixedClock(EVENING), tools, bengaluru);
        assert.deepEqual(viewModel.state, { city: 'Bengaluru', time: undefined, offset: 'UTC+5:30', fit: 4.04, note: 'Indian Standard Time' });
    });

    it('shows the local time once started, and keeps the offset after the zone’s name', () => {
        const viewModel = new LocalTimeViewModel(new FixedClock(EVENING), tools, bengaluru);
        viewModel.start();
        assert.deepEqual(viewModel.state, { city: 'Bengaluru', time: '23:04', offset: 'UTC+5:30', fit: 2.45, note: 'Indian Standard Time, UTC+5:30' });
    });

    it('moves on with every minute the clock reports, and stops listening once disposed', () => {
        const clock = new FixedClock(EVENING);
        const viewModel = new LocalTimeViewModel(clock, tools, bengaluru);
        const seen: (string | undefined)[] = [];
        viewModel.subscribe(state => seen.push(state.time));
        viewModel.start();
        clock.advance(1);
        clock.advance(56);
        assert.deepEqual(seen, ['23:04', '23:05', '00:01']);
        viewModel.dispose();
        assert.equal(clock.listenerCount, 0);
        clock.advance(1);
        assert.equal(viewModel.state.time, '00:01');
    });

    it('rejects input whose time zone is not one', () => {
        assert.throws(() => new LocalTimeViewModel(new FixedClock(), tools, { city: 'Bengaluru', timeZone: { id: 'IST', name: 'Indian Standard Time', utcOffset: '+05:30' } }), RangeError);
    });
});
