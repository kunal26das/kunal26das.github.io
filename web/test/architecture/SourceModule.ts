import type { SourceExpression } from './SourceExpression.ts';
import type { SourceIdentifier } from './SourceIdentifier.ts';
import type { SourceReference } from './SourceReference.ts';
import type { SourceStatement } from './SourceStatement.ts';
import type { SourceText } from './SourceText.ts';

/**
 * One TypeScript file of the web source: where it is, what it imports, what it declares, the text
 * its markup holds, the globals it uses, what it computes and any comment that switches off type checking.
 */
export class SourceModule {
    /** The path relative to web/src, with forward slashes, such as domain/model/Role.ts. */
    readonly path: string;
    readonly references: readonly SourceReference[];
    /** Top-level statements other than imports, in source order. */
    readonly statements: readonly SourceStatement[];
    /** The JSX text of a view, in source order, without whitespace-only runs. */
    readonly texts: readonly SourceText[];
    /** Names used without being declared in the file (globals), in source order. */
    readonly globals: readonly SourceIdentifier[];
    /** Calls, constructions, template literals and concatenations, in source order. */
    readonly expressions: readonly SourceExpression[];
    /** Each @ts-nocheck, @ts-ignore or @ts-expect-error in the file, with its line. */
    readonly directives: readonly SourceText[];

    constructor(
        path: string,
        references: readonly SourceReference[],
        statements: readonly SourceStatement[],
        texts: readonly SourceText[] = [],
        usage: {
            readonly globals?: readonly SourceIdentifier[];
            readonly expressions?: readonly SourceExpression[];
            readonly directives?: readonly SourceText[];
        } = {},
    ) {
        this.path = path;
        this.references = Object.freeze([...references]);
        this.statements = Object.freeze([...statements]);
        this.texts = Object.freeze([...texts]);
        this.globals = Object.freeze([...(usage.globals ?? [])]);
        this.expressions = Object.freeze([...(usage.expressions ?? [])]);
        this.directives = Object.freeze([...(usage.directives ?? [])]);
        Object.freeze(this);
    }

    /** The file's name without its extension: the name its owner must have. */
    get name(): string {
        return (this.path.split('/').pop() ?? '').replace(/\.tsx?$/, '');
    }

    get isTsx(): boolean {
        return this.path.endsWith('.tsx');
    }

    /** The path as the messages name it, from the web package: src/domain/model/Role.ts. */
    get displayPath(): string {
        return `src/${this.path}`;
    }
}
