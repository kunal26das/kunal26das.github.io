import { ThemeName } from '../../src/domain/model/ThemeName.ts';
import type { SystemThemeSource } from '../../src/application/port/SystemThemeSource.ts';

/** A system colour scheme a test can change, notifying listeners like matchMedia does. */
export class ControllableSystemThemeSource implements SystemThemeSource {
    private theme: ThemeName;
    private readonly listeners = new Set<(theme: ThemeName) => void>();

    constructor(theme: ThemeName = ThemeName.LIGHT) {
        this.theme = theme;
    }

    current(): ThemeName {
        return this.theme;
    }

    subscribe(listener: (theme: ThemeName) => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    /** Changes the system scheme and tells every listener. */
    change(theme: ThemeName): void {
        this.theme = theme;
        for (const listener of [...this.listeners]) listener(theme);
    }

    get listenerCount(): number {
        return this.listeners.size;
    }
}
