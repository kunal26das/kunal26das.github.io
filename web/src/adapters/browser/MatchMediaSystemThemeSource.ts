import { ThemeName } from '../../domain/model/ThemeName.ts';
import type { SystemThemeSource } from '../../application/port/SystemThemeSource.ts';

/**
 * Reads the system colour scheme through matchMedia("(prefers-color-scheme: dark)"). Without
 * matchMedia, or when it throws, the system counts as light (what the stylesheets assume) and
 * changes are not reported.
 */
export class MatchMediaSystemThemeSource implements SystemThemeSource {
    static readonly QUERY = '(prefers-color-scheme: dark)';

    private readonly browser: Partial<Pick<typeof globalThis, 'matchMedia'>>;

    /** Pass the window. */
    constructor(browser: Partial<Pick<typeof globalThis, 'matchMedia'>>) {
        this.browser = browser;
    }

    current(): ThemeName {
        return this.themeOf(this.query());
    }

    subscribe(listener: (theme: ThemeName) => void): () => void {
        const query = this.query();
        if (query === null) return () => {};
        const onChange = (): void => listener(this.themeOf(query));
        try {
            if (typeof query.addEventListener === 'function') {
                query.addEventListener('change', onChange);
                return () => {
                    try {
                        query.removeEventListener('change', onChange);
                    } catch {
                        // Nothing left to stop.
                    }
                };
            }
            // Safari before 14 only offers the older listener methods.
            if (typeof query.addListener === 'function') {
                query.addListener(onChange);
                return () => {
                    try {
                        query.removeListener(onChange);
                    } catch {
                        // Nothing left to stop.
                    }
                };
            }
        } catch {
            // Changes cannot be observed; the current theme still applies.
        }
        return () => {};
    }

    private query(): MediaQueryList | null {
        try {
            return this.browser.matchMedia?.(MatchMediaSystemThemeSource.QUERY) ?? null;
        } catch {
            return null;
        }
    }

    private themeOf(query: MediaQueryList | null): ThemeName {
        try {
            return query?.matches === true ? ThemeName.DARK : ThemeName.LIGHT;
        } catch {
            return ThemeName.LIGHT;
        }
    }
}
