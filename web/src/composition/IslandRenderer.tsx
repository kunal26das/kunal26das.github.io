import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Island } from '../presentation/react/Island.tsx';
import type { IslandState } from '../presentation/viewmodel/state/IslandState.ts';
import type { IslandRegistry } from './IslandRegistry.ts';

/**
 * Renders an island as the build publishes it: its view, rendered for hydration, inside a wrapper
 * that names the island and carries its input as JSON for the browser to read back.
 */
export class IslandRenderer {
    private readonly registry: IslandRegistry;

    constructor(registry: IslandRegistry) {
        this.registry = registry;
    }

    /** A bound method, so a page view can be handed it as its renderIsland callback. */
    readonly render = (island: IslandState): ReactElement => {
        const element = this.registry.create(island);
        if (element === null) throw new RangeError(`Unknown island: ${island.name}`);
        const props = island.props === undefined ? undefined : JSON.stringify(island.props);
        return <Island name={island.name} props={props} html={renderToString(element)} />;
    };
}
