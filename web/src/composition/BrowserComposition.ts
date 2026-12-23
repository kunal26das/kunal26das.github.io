import type { ReactElement } from 'react';
import { brand } from '../adapters/content/record/brand.ts';
import { SiteRoutes } from '../presentation/common/SiteRoutes.ts';
import { BrowserPorts } from './BrowserPorts.ts';
import { InteractionViewModelFactory } from './InteractionViewModelFactory.ts';
import type { IslandRegistry } from './IslandRegistry.ts';
import { SiteIslands } from './SiteIslands.tsx';

/**
 * The browser's composition root for the React pages: the same islands the build registered, bound
 * to view models that use the browser's ports. Each starts unresolved, like its build-time render,
 * and resolves once hydrated.
 */
export class BrowserComposition {
    private readonly islands: IslandRegistry;

    constructor(browser: Window & typeof globalThis) {
        this.islands = SiteIslands.registry(new InteractionViewModelFactory(new BrowserPorts(browser), { brand, routes: new SiteRoutes() }));
    }

    /**
     * The island to hydrate, from the name and the JSON input the build published with it (its
     * data-island and data-props attributes), or null for a name no island is registered under.
     * The island's own reader checks the input's shape.
     */
    island(name: string, propsJson: string | undefined): ReactElement | null {
        const props: unknown = propsJson === undefined || propsJson === '' ? undefined : JSON.parse(propsJson);
        return this.islands.create({ name, props: props as Readonly<Record<string, unknown>> | undefined });
    }
}
