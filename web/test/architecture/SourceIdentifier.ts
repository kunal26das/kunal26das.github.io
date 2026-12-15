/**
 * A name that a source file uses without declaring it anywhere in the file, such as window,
 * document, Date or localStorage: a global the file reaches for.
 */
export interface SourceIdentifier {
    readonly name: string;
    /** The 1-based line where the name is used. */
    readonly line: number;
}
