import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedClock } from '../../src/adapters/memory/FixedClock.ts';
import { FixedSectionVisibilitySource } from '../../src/adapters/memory/FixedSectionVisibilitySource.ts';
import { FixedSystemThemeSource } from '../../src/adapters/memory/FixedSystemThemeSource.ts';
import { InMemoryClipboardWriter } from '../../src/adapters/memory/InMemoryClipboardWriter.ts';
import { InMemoryThemePreferenceStore } from '../../src/adapters/memory/InMemoryThemePreferenceStore.ts';
import { InMemoryThemeSurface } from '../../src/adapters/memory/InMemoryThemeSurface.ts';
import { InteractionViewModelFactory } from '../../src/composition/InteractionViewModelFactory.ts';
import { MemoryPorts } from '../../src/composition/MemoryPorts.ts';
import { ThemeName } from '../../src/domain/model/ThemeName.ts';
import { ThemePreference } from '../../src/domain/model/ThemePreference.ts';
import { ControllableScrollMetricsSource } from '../fixture/ControllableScrollMetricsSource.ts';
import { PresentationFixture } from '../fixture/PresentationFixture.ts';

const header = { brand: PresentationFixture.brand(), routes: PresentationFixture.routes() };
const bengaluru = { city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } };

describe('InteractionViewModelFactory', () => {
    it('creates every island’s view model unresolved on memory ports, as the build renders them', () => {
        const factory = new InteractionViewModelFactory(new MemoryPorts(), header);
        assert.equal(factory.themeToggle().state.hidden, true);
        assert.equal(factory.navigation('home').state.brand.name, 'Ada Example');
        assert.equal(factory.menu().state.open, false);
        assert.equal(factory.readingProgress().state.style, undefined);
        assert.equal(factory.tableOfContents([{ id: 'a', label: 'A' }], true).state.compact, true);
        assert.equal(factory.copyLink({ label: 'Copy', value: 'x', copied: 'Copied.' }).state.hidden, true);
        assert.deepEqual(factory.localTime(bengaluru).state, { city: 'Bengaluru', time: undefined, offset: 'UTC+5:30', fit: 4.04, note: 'Indian Standard Time' });
    });

    it('binds the view models to the ports it is given', async () => {
        const surface = new InMemoryThemeSurface();
        const clipboard = new InMemoryClipboardWriter();
        const metrics = new ControllableScrollMetricsSource();
        const factory = new InteractionViewModelFactory({
            themePreferences: new InMemoryThemePreferenceStore(ThemePreference.explicit(ThemeName.DARK)),
            systemTheme: new FixedSystemThemeSource(ThemeName.LIGHT),
            themeSurface: surface,
            clipboard,
            sectionVisibility: new FixedSectionVisibilitySource(['projects']),
            scrollMetrics: metrics,
            clock: new FixedClock(Date.UTC(2026, 10, 27, 17, 34)),
        }, header);
        factory.themeToggle().start();
        assert.equal(surface.theme, ThemeName.DARK);
        const navigation = factory.navigation('home');
        navigation.start();
        assert.equal(navigation.state.links.find(link => link.key === 'projects')?.current, 'location');
        await factory.copyLink({ label: 'Copy', value: 'https://example.com/', copied: 'Copied.' }).copy();
        assert.equal(clipboard.text, 'https://example.com/');
        factory.readingProgress().start();
        assert.deepEqual(metrics.watched, [[]]);
        const city = factory.localTime(bengaluru);
        city.start();
        assert.equal(city.state.time, '23:04');
    });
});
