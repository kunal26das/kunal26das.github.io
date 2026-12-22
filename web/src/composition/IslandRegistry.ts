import type { ReactElement } from 'react';
import type { IslandState } from '../presentation/viewmodel/state/IslandState.ts';

/**
 * Maps island names to what creates them: a reader that checks the island's published input and a
 * factory that binds its view to new view models. It knows no island itself; SiteIslands registers
 * the site's, so adding an island adds a registration and changes neither this registry nor the entries.
 */
export class IslandRegistry {
    private readonly islands = new Map<string, (props: unknown) => ReactElement>();

    /** Registers an island; the reader turns its published JSON input into the input the factory takes. */
    register<I>(name: string, read: (props: unknown) => I, create: (input: I) => ReactElement): this {
        if (this.islands.has(name)) throw new RangeError(`An island is already registered as "${name}".`);
        this.islands.set(name, props => create(read(props)));
        return this;
    }

    /** The island's view bound to new view models, or null when no island has that name. */
    create(island: IslandState): ReactElement | null {
        const create = this.islands.get(island.name);
        return create === undefined ? null : create(island.props);
    }
}
