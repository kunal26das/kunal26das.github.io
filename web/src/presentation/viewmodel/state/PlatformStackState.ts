/**
 * The homepage's platform stack figure: its heading, product features on top, the layers Kunal
 * built or runs (each linking to the achievement group that states its figure, and naming its
 * work), and the runtimes at the base. Each part carries the order in which it assembles, from the
 * base upwards, and its label.
 */
export interface PlatformStackState {
    readonly title: string;
    readonly subtitle: string;
    readonly featuresLabel: string;
    readonly featuresOrder: number;
    readonly features: readonly string[];
    /** The accessible name of the list of layers. */
    readonly layersLabel: string;
    readonly layers: readonly {
        readonly key: string;
        readonly href: string;
        readonly name: string;
        readonly proof: string;
        /** What Kunal did with the layer, as the page names it: "Built" or "Ran". */
        readonly work: string;
        readonly order: number;
    }[];
    /** The accessible name of the list of runtimes. */
    readonly runtimesLabel: string;
    readonly baseOrder: number;
    readonly runtimes: readonly string[];
    readonly caption: string;
}
