import { readdirSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import type { CallExpression, Identifier, Node, SourceFile, Statement } from 'typescript/unstable/ast';
import {
    ModifierFlags,
    NodeFlags,
    SyntaxKind,
    isArrayLiteralExpression,
    isArrowFunction,
    isAsExpression,
    isBinaryExpression,
    isCallExpression,
    isClassDeclaration,
    isClassExpression,
    isEnumDeclaration,
    isExportAssignment,
    isExportDeclaration,
    isExternalModuleReference,
    isFunctionDeclaration,
    isFunctionExpression,
    isGetAccessorDeclaration,
    isIdentifier,
    isImportDeclaration,
    isImportEqualsDeclaration,
    isImportTypeNode,
    isInterfaceDeclaration,
    isJsxAttribute,
    isJsxExpression,
    isJsxText,
    isLiteralTypeNode,
    isMetaProperty,
    isMethodDeclaration,
    isModuleDeclaration,
    isNamedExports,
    isNewExpression,
    isNoSubstitutionTemplateLiteral,
    isNonNullExpression,
    isObjectLiteralExpression,
    isParenthesizedExpression,
    isPropertyAccessExpression,
    isPropertyAssignment,
    isSatisfiesExpression,
    isSetAccessorDeclaration,
    isStringLiteral,
    isTemplateExpression,
    isTypeAliasDeclaration,
    isVariableStatement,
    skipTrivia,
} from 'typescript/unstable/ast';
import { API } from 'typescript/unstable/sync';
import type { SourceExpression } from './SourceExpression.ts';
import type { SourceIdentifier } from './SourceIdentifier.ts';
import { SourceModule } from './SourceModule.ts';
import type { SourceReference } from './SourceReference.ts';
import type { SourceStatement } from './SourceStatement.ts';
import type { SourceText } from './SourceText.ts';

/**
 * The web source as the TypeScript compiler parses it: every module of the project that
 * web/tsconfig.json defines, with its references to other modules, its top-level statements, the
 * JSX text of its markup, the globals it uses and what it computes.
 * Parsing with the compiler, rather than matching text, finds every kind of import (type-only,
 * side-effect, re-exports, dynamic import(), import() types, require() and import.meta.glob())
 * and ignores look-alikes in comments, strings and JSX text.
 *
 * It uses TypeScript 7's API (typescript/unstable/*), which runs the pinned native compiler in a
 * child process for the duration of read(). The API is marked unstable, so a TypeScript upgrade may
 * need this reader updated; the exact version pin in package.json keeps the result reproducible.
 */
export class SourceProgram {
    /** The comments that switch type checking off for a file or a line. */
    private static readonly DIRECTIVE = /@ts-(?:nocheck|ignore|expect-error)\b/g;
    /** JSX attributes whose value is text a visitor reads or hears, as opposed to markup such as class names. */
    private static readonly COPY_ATTRIBUTES: ReadonlySet<string> = new Set([
        'aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'alt', 'placeholder', 'label',
    ]);
    /** Parents whose name is a declaration, so the identifier names nothing global. */
    private static readonly DECLARATIONS: ReadonlySet<SyntaxKind> = new Set([
        SyntaxKind.VariableDeclaration, SyntaxKind.Parameter, SyntaxKind.FunctionDeclaration, SyntaxKind.FunctionExpression,
        SyntaxKind.ClassDeclaration, SyntaxKind.ClassExpression, SyntaxKind.InterfaceDeclaration, SyntaxKind.TypeAliasDeclaration,
        SyntaxKind.EnumDeclaration, SyntaxKind.ModuleDeclaration, SyntaxKind.TypeParameter, SyntaxKind.ImportSpecifier,
        SyntaxKind.ImportClause, SyntaxKind.NamespaceImport, SyntaxKind.ImportEqualsDeclaration, SyntaxKind.BindingElement,
    ]);
    /** Parents whose name is a member or label: the identifier is not a reference to a variable. */
    private static readonly MEMBERS: ReadonlySet<SyntaxKind> = new Set([
        SyntaxKind.PropertyAccessExpression, SyntaxKind.PropertyAssignment, SyntaxKind.PropertySignature,
        SyntaxKind.PropertyDeclaration, SyntaxKind.MethodDeclaration, SyntaxKind.MethodSignature, SyntaxKind.GetAccessor,
        SyntaxKind.SetAccessor, SyntaxKind.EnumMember, SyntaxKind.JsxAttribute, SyntaxKind.ExportSpecifier,
        SyntaxKind.LabeledStatement, SyntaxKind.BreakStatement, SyntaxKind.ContinueStatement, SyntaxKind.NamespaceExport,
    ]);

    /** The web package's folder, which holds tsconfig.json and src/. */
    readonly webRoot: string;
    readonly sourceRoot: string;
    /** Every .ts and .tsx file under src/, in path order. */
    readonly modules: readonly SourceModule[];
    /** Every other file under src/, relative to it, such as article bodies (.html). */
    readonly otherFiles: readonly string[];
    /** TypeScript files under src/ that the project does not compile, relative to src/. */
    readonly uncompiledFiles: readonly string[];
    /** Symbolic links under src/, relative to it: a link would let a file sit in two layers at once. */
    readonly links: readonly string[];

    private constructor(webRoot: string, files: {
        readonly modules: readonly SourceModule[];
        readonly otherFiles: readonly string[];
        readonly uncompiledFiles: readonly string[];
        readonly links: readonly string[];
    }) {
        this.webRoot = webRoot;
        this.sourceRoot = join(webRoot, 'src');
        this.modules = Object.freeze([...files.modules]);
        this.otherFiles = Object.freeze([...files.otherFiles]);
        this.uncompiledFiles = Object.freeze([...files.uncompiledFiles]);
        this.links = Object.freeze([...files.links]);
        Object.freeze(this);
    }

    /** Parses the project defined by <webRoot>/tsconfig.json and lists the files under <webRoot>/src. */
    static read(webRoot: string): SourceProgram {
        const sourceRoot = join(webRoot, 'src');
        const onDisk = SourceProgram.filesUnder(sourceRoot);
        const api = new API({ cwd: webRoot });
        try {
            const snapshot = api.updateSnapshot({ openProjects: [join(webRoot, 'tsconfig.json')] });
            const project = snapshot.getProjects()[0];
            if (project === undefined) throw new Error(`TypeScript could not open ${join(webRoot, 'tsconfig.json')}.`);
            const modules: SourceModule[] = [];
            const compiled = new Set<string>();
            for (const fileName of project.program.getSourceFileNames()) {
                const path = SourceProgram.relativePath(sourceRoot, fileName);
                if (path === null) continue;
                const sourceFile = project.program.getSourceFile(fileName);
                if (sourceFile === undefined) throw new Error(`TypeScript did not parse ${fileName}.`);
                compiled.add(path);
                modules.push(SourceProgram.module(path, sourceFile));
            }
            modules.sort((a, b) => a.path.localeCompare(b.path));
            const typescript = onDisk.files.filter(path => /\.tsx?$/.test(path));
            return new SourceProgram(webRoot, {
                modules,
                otherFiles: onDisk.files.filter(path => !/\.tsx?$/.test(path)),
                uncompiledFiles: typescript.filter(path => !compiled.has(path)),
                links: onDisk.links,
            });
        } finally {
            api.close();
        }
    }

    private static module(path: string, sourceFile: SourceFile): SourceModule {
        const text = sourceFile.text;
        const lineAt = (position: number): number => {
            let count = 1;
            for (let index = text.indexOf('\n'); index !== -1 && index < position; index = text.indexOf('\n', index + 1)) count++;
            return count;
        };
        const line = (node: Node): number => lineAt(skipTrivia(text, node.pos));
        const references: SourceReference[] = [];
        const texts: SourceText[] = [];
        const used: SourceIdentifier[] = [];
        const declared = new Set<string>();
        const expressions: SourceExpression[] = [];
        const visit = (node: Node): void => {
            const reference = SourceProgram.reference(node, path);
            if (reference !== null) {
                for (const specifier of reference.specifiers) references.push({ specifier, form: reference.form, line: line(node) });
            }
            const copy = SourceProgram.copyOf(node);
            if (copy !== null) texts.push({ text: copy, line: line(node) });
            if (isIdentifier(node)) {
                const role = SourceProgram.roleOf(node);
                if (role === 'declaration') declared.add(node.text);
                else if (role === 'reference') used.push({ name: node.text, line: line(node) });
            }
            const expression = SourceProgram.expression(node);
            if (expression !== null) expressions.push({ ...expression, line: line(node) });
            node.forEachChild(visit);
        };
        sourceFile.forEachChild(visit);
        const statements = sourceFile.statements.flatMap(statement => SourceProgram.statements(statement, line(statement)));
        const directives = [...text.matchAll(SourceProgram.DIRECTIVE)].map(match => ({ text: match[0], line: lineAt(match.index) }));
        return new SourceModule(path, references, statements, texts, {
            globals: used.filter(identifier => !declared.has(identifier.name)),
            expressions,
            directives,
        });
    }

    /**
     * The text a node writes into the markup for a visitor: JSX text, a string literal given as a JSX
     * child ({' to '}), or the literal value of an attribute such as aria-label, title or alt.
     */
    private static copyOf(node: Node): string | null {
        if (isJsxText(node)) return node.containsOnlyTriviaWhiteSpaces ? null : node.text;
        if (isJsxExpression(node) && node.parent.kind !== SyntaxKind.JsxAttribute && node.expression !== undefined) {
            return SourceProgram.literal(node.expression);
        }
        if (isJsxAttribute(node) && isIdentifier(node.name) && SourceProgram.COPY_ATTRIBUTES.has(node.name.text) && node.initializer !== undefined) {
            const value = node.initializer;
            if (isStringLiteral(value)) return value.text;
            if (isJsxExpression(value) && value.expression !== undefined) return SourceProgram.literal(value.expression);
        }
        return null;
    }

    /**
     * Whether an identifier declares a name, refers to one, or is a member name, label or JSX tag
     * (neither). A name the file declares anywhere is local to it; every other reference is a global.
     */
    private static roleOf(node: Identifier): 'declaration' | 'reference' | 'member' {
        const parent = node.parent;
        const named = parent as Node & { readonly name?: Node; readonly propertyName?: Node; readonly tagName?: Node; readonly right?: Node; readonly label?: Node };
        if (named.tagName === node || named.propertyName === node || named.label === node) return 'member';
        if (parent.kind === SyntaxKind.QualifiedName && named.right === node) return 'member';
        if (named.name === node) {
            if (SourceProgram.DECLARATIONS.has(parent.kind)) return 'declaration';
            if (SourceProgram.MEMBERS.has(parent.kind)) return 'member';
        }
        return 'reference';
    }

    /** A call, construction, template literal or concatenation, without its line. */
    private static expression(node: Node): Omit<SourceExpression, 'line'> | null {
        if (isCallExpression(node)) return { kind: 'call', name: SourceProgram.calleeName(node.expression) };
        if (isNewExpression(node)) return { kind: 'new', name: SourceProgram.calleeName(node.expression) };
        if (isTemplateExpression(node)) return { kind: 'template literal', name: null };
        // A template literal without substitutions is an expression only outside type positions and imports.
        if (isNoSubstitutionTemplateLiteral(node) && node.parent.kind !== SyntaxKind.LiteralType && !SourceProgram.isSpecifier(node)) {
            return { kind: 'template literal', name: null };
        }
        if (isBinaryExpression(node)
            && (node.operatorToken.kind === SyntaxKind.PlusToken || node.operatorToken.kind === SyntaxKind.PlusEqualsToken)) {
            return { kind: 'concatenation', name: null };
        }
        return null;
    }

    /** The method, function or class a call or construction names: sort for list.sort(), Date for new Date(). */
    private static calleeName(callee: CallExpression['expression']): string | null {
        if (isIdentifier(callee)) return callee.text;
        if (isPropertyAccessExpression(callee)) return callee.name.text;
        return null;
    }

    /** A literal that names a module: the argument of import(), require() or import.meta.glob(). */
    private static isSpecifier(node: Node): boolean {
        const parent = node.parent;
        return isCallExpression(parent) && SourceProgram.isModuleCall(parent);
    }

    private static isModuleCall(node: CallExpression): boolean {
        const callee = node.expression;
        return callee.kind === SyntaxKind.ImportKeyword
            || (isIdentifier(callee) && callee.text === 'require')
            || SourceProgram.isGlob(node);
    }

    private static isGlob(node: CallExpression): boolean {
        const callee = node.expression;
        return isPropertyAccessExpression(callee) && callee.name.text === 'glob' && isMetaProperty(callee.expression)
            && callee.expression.keywordToken === SyntaxKind.ImportKeyword;
    }

    /** The modules a node refers to, if it is an import, a re-export or a module-loading call. */
    private static reference(node: Node, path: string): { readonly form: string; readonly specifiers: readonly (string | null)[] } | null {
        if (isImportDeclaration(node)) {
            const form = node.importClause === undefined
                ? 'side-effect import'
                : node.importClause.phaseModifier === SyntaxKind.TypeKeyword ? 'import type' : 'import';
            return { form, specifiers: [SourceProgram.literal(node.moduleSpecifier)] };
        }
        if (isExportDeclaration(node) && node.moduleSpecifier !== undefined) {
            const form = node.exportClause === undefined || !isNamedExports(node.exportClause) ? 'export * from' : 'export … from';
            return { form, specifiers: [SourceProgram.literal(node.moduleSpecifier)] };
        }
        if (isImportEqualsDeclaration(node) && isExternalModuleReference(node.moduleReference)) {
            return { form: 'import = require()', specifiers: [SourceProgram.literal(node.moduleReference.expression)] };
        }
        if (isImportTypeNode(node)) {
            const argument = node.argument;
            return { form: 'import() type', specifiers: [isLiteralTypeNode(argument) ? SourceProgram.literal(argument.literal) : null] };
        }
        if (isCallExpression(node)) {
            const callee = node.expression;
            const first = node.arguments[0];
            if (callee.kind === SyntaxKind.ImportKeyword) {
                return { form: 'dynamic import()', specifiers: [first === undefined ? null : SourceProgram.literal(first)] };
            }
            if (isIdentifier(callee) && callee.text === 'require') {
                return { form: 'require()', specifiers: [first === undefined ? null : SourceProgram.literal(first)] };
            }
            if (SourceProgram.isGlob(node)) return { form: 'import.meta.glob()', specifiers: SourceProgram.globPatterns(node, path) };
        }
        return null;
    }

    /**
     * The patterns an import.meta.glob() call searches, each resolved against the call's base
     * option when it has one, so a glob cannot reach another layer through its options; a base the
     * reader cannot read makes every pattern computed.
     */
    private static globPatterns(node: CallExpression, path: string): readonly (string | null)[] {
        const [first, options] = node.arguments;
        const patterns = first !== undefined && isArrayLiteralExpression(first) ? [...first.elements] : [first];
        let base: string | null | undefined;
        if (options !== undefined) {
            if (!isObjectLiteralExpression(options)) return [null];
            for (const property of options.properties) {
                const key = 'name' in property ? property.name : undefined;
                const named = key !== undefined && (isIdentifier(key) || isStringLiteral(key)) ? key.text : null;
                if (named === 'base' || named === null) base = isPropertyAssignment(property) ? SourceProgram.literal(property.initializer) : null;
            }
        }
        if (base === null) return [null];
        const from = base;
        return patterns
            .map(pattern => (pattern === undefined ? null : SourceProgram.literal(pattern)))
            // Negated patterns only narrow a glob; they name nothing to import.
            .filter(pattern => pattern === null || !pattern.startsWith('!'))
            .map(pattern => (pattern === null || from === undefined || !pattern.startsWith('.')
                ? pattern
                : SourceProgram.rebased(path, from, pattern)));
    }

    /** A relative glob pattern rewritten from the importing file's folder, after resolving it against base. */
    private static rebased(path: string, base: string, pattern: string): string {
        const folder = posix.dirname(`/src/${path}`);
        const absolute = posix.join(base.startsWith('/') ? base : posix.join(folder, base), pattern);
        const fromFile = posix.relative(folder, absolute);
        return fromFile.startsWith('.') ? fromFile : `./${fromFile}`;
    }

    private static statements(statement: Statement, line: number): readonly SourceStatement[] {
        const flags = SourceProgram.modifierFlags(statement);
        const exported = (flags & ModifierFlags.Export) !== 0;
        const defaultExport = (flags & ModifierFlags.Default) !== 0;
        const declared = (kind: string, name: string | null, isFunction = false): SourceStatement[] =>
            [{ kind, name, exported, defaultExport, isFunction, line }];
        if (isImportDeclaration(statement)) return [];
        if (isImportEqualsDeclaration(statement)) {
            return isExternalModuleReference(statement.moduleReference) ? [] : declared('import alias', statement.name.text);
        }
        if (isClassDeclaration(statement)) return declared('class', statement.name?.text ?? null);
        if (isInterfaceDeclaration(statement)) return declared('interface', statement.name.text);
        if (isTypeAliasDeclaration(statement)) return declared('type alias', statement.name.text);
        if (isFunctionDeclaration(statement)) return declared('function', statement.name?.text ?? null, true);
        if (isEnumDeclaration(statement)) return declared('enum', statement.name.text);
        if (isModuleDeclaration(statement)) return declared('namespace', statement.name.text ?? null);
        if (isExportAssignment(statement)) {
            return [{ kind: 'default export', name: null, exported: true, defaultExport: true, isFunction: false, line }];
        }
        if (isExportDeclaration(statement)) {
            if (statement.moduleSpecifier !== undefined) {
                return [{ kind: 're-export', name: SourceProgram.literal(statement.moduleSpecifier), exported: true, defaultExport: false, isFunction: false, line }];
            }
            const names = statement.exportClause !== undefined && isNamedExports(statement.exportClause)
                ? statement.exportClause.elements.map(element => element.name.text).join(', ')
                : null;
            return [{ kind: 'export list', name: names, exported: true, defaultExport: false, isFunction: false, line }];
        }
        if (isVariableStatement(statement)) {
            const list = statement.declarationList;
            const kind = (list.flags & NodeFlags.Const) !== 0 ? 'const' : (list.flags & NodeFlags.Let) !== 0 ? 'let' : 'var';
            return list.declarations.map(declaration => ({
                kind,
                name: isIdentifier(declaration.name) ? declaration.name.text : null,
                exported,
                defaultExport,
                isFunction: declaration.initializer !== undefined && SourceProgram.isFunctionValue(declaration.initializer),
                line,
            }));
        }
        return declared('statement', SyntaxKind[statement.kind] ?? null);
    }

    /**
     * The statement's modifier flags (export, default). Only statements that can carry modifiers
     * have them, so the generic Statement type does not declare the field.
     */
    private static modifierFlags(statement: Statement): ModifierFlags {
        if (!('modifierFlags' in statement)) return ModifierFlags.None;
        const flags = statement.modifierFlags;
        return typeof flags === 'number' ? flags : ModifierFlags.None;
    }

    /**
     * A function, an arrow function, a class expression, or an object literal that holds any of
     * them or a method (behaviour outside a named class), possibly parenthesised or asserted to a type.
     */
    private static isFunctionValue(node: Node): boolean {
        let value = node;
        while (isParenthesizedExpression(value) || isAsExpression(value) || isSatisfiesExpression(value) || isNonNullExpression(value)) {
            value = value.expression;
        }
        if (isObjectLiteralExpression(value)) {
            return value.properties.some(property => isMethodDeclaration(property) || isGetAccessorDeclaration(property) || isSetAccessorDeclaration(property)
                || (isPropertyAssignment(property) && SourceProgram.isFunctionValue(property.initializer)));
        }
        return isArrowFunction(value) || isFunctionExpression(value) || isClassExpression(value);
    }

    /** The text of a string literal, or null when the specifier is computed. */
    private static literal(node: Node): string | null {
        return isStringLiteral(node) || isNoSubstitutionTemplateLiteral(node) ? node.text : null;
    }

    /** The path relative to src/ with forward slashes, or null when the file is outside src/. */
    private static relativePath(sourceRoot: string, fileName: string): string | null {
        const path = relative(sourceRoot, fileName);
        return path === '' || path.startsWith('..') || path.includes(':') ? null : path.split(sep).join('/');
    }

    /** The regular files under a folder, and separately its symbolic links, which are never followed. */
    private static filesUnder(folder: string, base: string = folder): { readonly files: string[]; readonly links: string[] } {
        const files: string[] = [];
        const links: string[] = [];
        for (const entry of readdirSync(folder, { withFileTypes: true })) {
            const path = join(folder, entry.name);
            const name = relative(base, path).split(sep).join('/');
            if (entry.isSymbolicLink()) {
                links.push(name);
            } else if (entry.isDirectory()) {
                const inner = SourceProgram.filesUnder(path, base);
                files.push(...inner.files);
                links.push(...inner.links);
            } else if (entry.isFile()) {
                files.push(name);
            }
        }
        return { files: files.sort(), links: links.sort() };
    }
}
