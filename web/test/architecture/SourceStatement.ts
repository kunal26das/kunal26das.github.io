/** A top-level statement of a source file, other than an import, as the architecture rules see it. */
export interface SourceStatement {
    /**
     * "class", "interface", "type alias", "function", "const", "let", "var", "enum", "namespace",
     * "export list", "re-export", "default export" or "statement" (code that runs when the module loads).
     */
    readonly kind: string;
    /** The declared name; the module specifier of a re-export; null for other statements. */
    readonly name: string | null;
    readonly exported: boolean;
    /** Exported as the module's default export. */
    readonly defaultExport: boolean;
    /**
     * A function declaration, or a variable initialised with a function, an arrow function, a class
     * expression or an object literal holding methods or functions: behaviour outside a named class.
     */
    readonly isFunction: boolean;
    /** The 1-based line where the statement starts. */
    readonly line: number;
}
