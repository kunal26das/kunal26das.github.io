import { TimeZone } from '../../domain/model/TimeZone.ts';
import type { Clock } from '../../application/port/Clock.ts';
import type { FigureFit } from '../common/FigureFit.ts';
import type { LocalTimeFormatter } from '../common/LocalTimeFormatter.ts';
import { ViewModel } from '../common/ViewModel.ts';
import type { LocalTimeInput } from './state/LocalTimeInput.ts';
import type { LocalTimeState } from './state/LocalTimeState.ts';

/**
 * The local time in the city Kunal works from. Until start() it shows what the build renders and a
 * page without JavaScript keeps: the zone's offset from UTC, with the zone's name beneath. Once
 * started it shows the local time, updated at the start of every minute, and adds the offset after
 * the zone's name, so the offset is never lost.
 */
export class LocalTimeViewModel extends ViewModel<LocalTimeState> {
    private readonly clock: Clock;
    private readonly formatter: LocalTimeFormatter;
    private readonly fits: FigureFit;
    private readonly zone: TimeZone;

    constructor(clock: Clock, tools: { readonly formatter: LocalTimeFormatter; readonly fits: FigureFit }, input: LocalTimeInput) {
        const zone = new TimeZone(input.timeZone.id, input.timeZone.name, input.timeZone.utcOffset);
        const offset = tools.formatter.offset(zone);
        super({ city: input.city, time: undefined, offset, fit: tools.fits.of(offset), note: zone.name });
        this.clock = clock;
        this.formatter = tools.formatter;
        this.fits = tools.fits;
        this.zone = zone;
    }

    protected override onStart(): void {
        this.addCleanup(this.clock.everyMinute(now => {
            const time = this.formatter.time(now, this.zone);
            this.update({ time, fit: this.fits.of(time), note: `${this.zone.name}, ${this.state.offset}` });
        }));
    }
}
