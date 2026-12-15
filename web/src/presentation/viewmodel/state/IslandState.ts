/**
 * An interactive part of a page, rendered at build time and hydrated in the browser: the island's
 * registered name and the JSON input from which the build and the browser both create its view
 * models, so both render it identically.
 */
export interface IslandState {
    readonly name: string;
    /** The island's input, published as its data-props attribute; undefined when it takes none. */
    readonly props: Readonly<Record<string, unknown>> | undefined;
}
