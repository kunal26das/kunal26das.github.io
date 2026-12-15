/** One row of the layer table in openspec/changes/adopt-clean-architecture/design.md. */
export interface ArchitectureLayer {
    readonly name: string;
    /** How messages refer to the layer's files, such as "the domain" or "views". */
    readonly description: string;
    /** Folders under src/, each ending in a slash, whose files belong to the layer. */
    readonly folders: readonly string[];
    /** The layers its files may import, its own included. */
    readonly mayImport: readonly string[];
    /** The packages (bare module specifiers) its files may import. */
    readonly packages: readonly string[];
}
