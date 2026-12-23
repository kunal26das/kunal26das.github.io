/** A place where the web source breaks one of the architecture rules. */
export interface ArchitectureViolation {
    /**
     * The rule broken: "layout" (a file outside the layer folders, not TypeScript, or a symbolic
     * link), "dependency" (an import or glob the layer table does not allow), "adapter" (an adapter
     * imported outside the composition roots and entry points), "owner" (not exactly one named
     * owner, named after the file), "free-function" (a function, or an object of methods, outside a
     * class or view component), "component" (a view file without exactly one component named after
     * it), "platform" (a browser global outside the browser adapters, composition roots and entry
     * points), "view" (a view that computes, formats or builds strings) or "type-check" (a comment
     * that switches type checking off).
     */
    readonly rule: string;
    /** The file, from the web package, such as src/domain/model/Role.ts. */
    readonly file: string;
    /** What is wrong, naming the file and the offending import or export. */
    readonly message: string;
}
