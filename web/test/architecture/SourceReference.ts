/**
 * One place where a source file names another module: an import of any kind, a re-export, a
 * dynamic import(), an import() type, a require() call or an import.meta.glob() pattern.
 */
export interface SourceReference {
    /** The module specifier as written, or null when it is computed while the program runs. */
    readonly specifier: string | null;
    /**
     * How the file names the module: "import", "import type", "side-effect import", "export … from",
     * "export * from", "dynamic import()", "import() type", "require()", "import = require()" or
     * "import.meta.glob()".
     */
    readonly form: string;
    /** The 1-based line where the reference starts. */
    readonly line: number;
}
