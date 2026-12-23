import type { ThemeName } from '../../domain/model/ThemeName.ts';

/** The theme the visitor's system colour scheme asks for. Implementations never throw. */
export interface SystemThemeSource {
    /** The system's theme now; light when the system cannot say. */
    current(): ThemeName;
    /** Calls the listener with the new theme whenever the system's changes; returns a function that stops listening. */
    subscribe(listener: (theme: ThemeName) => void): () => void;
}
