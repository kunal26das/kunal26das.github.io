import { posix } from 'node:path';
import type { ArchitectureLayer } from './ArchitectureLayer.ts';
import type { ArchitectureViolation } from './ArchitectureViolation.ts';
import type { SourceModule } from './SourceModule.ts';
import type { SourceReference } from './SourceReference.ts';
import type { SourceStatement } from './SourceStatement.ts';

/**
 * The rules of web/src that openspec/changes/adopt-clean-architecture/design.md sets out, applied to
 * parsed modules:
 *
 * - every file is TypeScript in one layer's folder (article and notice bodies are .html content);
 * - every import points inward, as the layer table allows, and only composition roots and entry
 *   points import adapters;
 * - each domain, application, adapter, presentation and composition file declares exactly one
 *   exported class or interface named after the file, and each content record one constant;
 * - each React view file holds exactly one component, named after the file;
 * - nothing declares a free function: behaviour lives in methods of named classes;
 * - only browser adapters, composition roots and entry points reach browser globals (window,
 *   document, localStorage and the like), and only composition roots and entry points glob-import;
 * - views (React views and DOM bindings) render view state: they do not sort, filter, format or
 *   construct anything, and build no strings;
 * - nothing switches type checking off (@ts-nocheck, @ts-ignore, @ts-expect-error).
 */
export class Architecture {
    /** design.md's layer table: the folders of each layer and what its files may import. */
    static readonly LAYERS: readonly ArchitectureLayer[] = Object.freeze([
        {
            name: 'domain',
            description: 'the domain',
            folders: ['domain/model/', 'domain/repository/'],
            mayImport: ['domain'],
            packages: [],
        },
        {
            name: 'application',
            description: 'the application layer',
            folders: ['application/usecase/', 'application/port/', 'application/model/'],
            mayImport: ['application', 'domain'],
            packages: [],
        },
        {
            name: 'adapters',
            description: 'adapters',
            folders: ['adapters/content/', 'adapters/browser/', 'adapters/memory/', 'adapters/feed/'],
            mayImport: ['adapters', 'application', 'domain'],
            packages: [],
        },
        {
            name: 'presentation',
            description: 'the presentation layer',
            folders: ['presentation/common/', 'presentation/viewmodel/'],
            mayImport: ['presentation', 'application', 'domain'],
            packages: [],
        },
        {
            name: 'views',
            description: 'views',
            folders: ['presentation/react/', 'presentation/dom/'],
            mayImport: ['views', 'presentation'],
            packages: ['react'],
        },
        {
            name: 'composition',
            description: 'composition roots',
            folders: ['composition/'],
            mayImport: ['composition', 'views', 'presentation', 'adapters', 'application', 'domain'],
            packages: ['react', 'react-dom/server'],
        },
        {
            name: 'entry',
            description: 'entry points',
            folders: ['entry/'],
            mayImport: ['composition', 'views', 'adapters'],
            packages: ['react-dom/client', 'react-dom/server'],
        },
    ]);
    /** The layers whose files may import adapters: adapters themselves, composition roots and entry points. */
    static readonly ADAPTER_USERS: readonly string[] = Object.freeze(['adapters', 'composition', 'entry']);
    /**
     * What views may import from the presentation layer besides view models and view state
     * (presentation/viewmodel/): the view-model base classes. Formatters and factories stay out of
     * views, so a view cannot format what it shows.
     */
    static readonly VIEW_MODEL_BASES: readonly string[] = Object.freeze(['presentation/common/ViewModel.ts', 'presentation/common/Observable.ts']);
    /** The one folder that holds content files other than TypeScript, and their extension. */
    static readonly CONTENT_FOLDER = 'adapters/content/';
    static readonly CONTENT_EXTENSION = '.html';
    /** The folder of the content records, each of which exports one constant. */
    static readonly RECORD_FOLDER = 'adapters/content/record/';
    /** The layers whose files may glob-import files: choosing what to import is composition's job. */
    static readonly GLOB_USERS: readonly string[] = Object.freeze(['composition', 'entry']);
    /** The folders whose files may use browser globals: browser adapters, composition roots and entry points. */
    static readonly BROWSER_FOLDERS: readonly string[] = Object.freeze(['adapters/browser/', 'composition/', 'entry/']);
    /**
     * Globals that reach the browser or the platform. Inner layers are also type-checked without the
     * DOM library (web/tsconfig.inner.json); this list catches what a cast would get past it, and
     * guards the views, which need the DOM types for React.
     */
    static readonly BROWSER_GLOBALS: ReadonlySet<string> = new Set([
        'window', 'self', 'globalThis', 'document', 'navigator', 'location', 'history', 'screen',
        'localStorage', 'sessionStorage', 'indexedDB', 'caches', 'cookieStore',
        'matchMedia', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback',
        'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'queueMicrotask',
        'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'BroadcastChannel', 'Worker',
        'IntersectionObserver', 'ResizeObserver', 'MutationObserver', 'PerformanceObserver', 'performance', 'crypto',
        'alert', 'confirm', 'prompt', 'scrollTo', 'scrollBy', 'innerWidth', 'innerHeight', 'scrollX', 'scrollY',
        'devicePixelRatio', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'customElements', 'Notification',
    ]);
    /**
     * Methods and functions a view may not call: sorting, filtering, searching, formatting and
     * converting belong in a view model. Views render lists with map() and call view-model commands.
     */
    static readonly VIEW_COMPUTATIONS: ReadonlySet<string> = new Set([
        'sort', 'toSorted', 'filter', 'reduce', 'reduceRight', 'slice', 'splice', 'toSpliced', 'join', 'concat', 'flat',
        'flatMap', 'find', 'findLast', 'findIndex', 'findLastIndex', 'some', 'every', 'includes', 'indexOf', 'lastIndexOf',
        'reverse', 'toReversed', 'with', 'fill', 'toLocaleString', 'toLocaleDateString', 'toLocaleTimeString',
        'toLocaleUpperCase', 'toLocaleLowerCase', 'toFixed', 'toPrecision', 'toExponential', 'toUpperCase', 'toLowerCase',
        'toISOString', 'toUTCString', 'toDateString', 'toTimeString', 'toJSON', 'padStart', 'padEnd', 'trim', 'trimStart',
        'trimEnd', 'replace', 'replaceAll', 'split', 'substring', 'substr', 'charAt', 'at', 'repeat', 'localeCompare',
        'normalize', 'startsWith', 'endsWith', 'match', 'matchAll', 'search', 'format', 'formatToParts', 'getFullYear',
        'getMonth', 'getDate', 'getDay', 'getHours', 'getMinutes', 'getTime', 'now', 'parse', 'stringify', 'round', 'floor',
        'ceil', 'min', 'max', 'abs', 'random', 'keys', 'values', 'entries', 'assign', 'from', 'of', 'isArray', 'fromEntries',
        'parseInt', 'parseFloat', 'encodeURIComponent', 'decodeURIComponent', 'encodeURI', 'decodeURI', 'String', 'Number',
        'Boolean', 'BigInt', 'Symbol',
    ]);
    /** Globals a view may not use, because each computes or formats something. */
    static readonly VIEW_GLOBALS: ReadonlySet<string> = new Set([
        'Date', 'Intl', 'Math', 'JSON', 'Number', 'String', 'Array', 'Object', 'RegExp', 'Reflect', 'parseInt', 'parseFloat',
        'encodeURIComponent', 'decodeURIComponent', 'encodeURI', 'decodeURI',
    ]);

    private readonly fileExists: (path: string) => boolean;

    /** fileExists tells whether a path relative to src/ names an existing file. */
    constructor(fileExists: (path: string) => boolean) {
        this.fileExists = fileExists;
        Object.freeze(this);
    }

    /** The layer whose folder holds the path (relative to src/), or null when no layer does. */
    layerOf(path: string): ArchitectureLayer | null {
        return Architecture.LAYERS.find(layer => layer.folders.some(folder => path.startsWith(folder))) ?? null;
    }

    /**
     * Every violation in the modules, and in the files under src/ that are not TypeScript modules
     * (otherFiles), that the TypeScript project leaves out (uncompiledFiles) or that are symbolic
     * links (links), paths relative to src/.
     */
    check(
        modules: readonly SourceModule[],
        otherFiles: readonly string[] = [],
        uncompiledFiles: readonly string[] = [],
        links: readonly string[] = [],
    ): ArchitectureViolation[] {
        return [
            ...otherFiles
                .filter(path => !(path.startsWith(Architecture.CONTENT_FOLDER) && path.endsWith(Architecture.CONTENT_EXTENSION)))
                .map(path => ({
                    rule: 'layout',
                    file: `src/${path}`,
                    message: `src/${path} is not TypeScript: web source files are .ts or .tsx, and only article and notice bodies (.html, under src/${Architecture.CONTENT_FOLDER}) are anything else.`,
                })),
            ...uncompiledFiles.map(path => ({
                rule: 'layout',
                file: `src/${path}`,
                message: `src/${path} is outside the TypeScript project (web/tsconfig.json), so nothing type-checks it.`,
            })),
            ...links.map(path => ({
                rule: 'layout',
                file: `src/${path}`,
                message: `src/${path} is a symbolic link; a linked file would sit in two layers at once, so keep a real file in one layer folder.`,
            })),
            ...modules.flatMap(module => [
                ...this.placement(module),
                ...this.dependencies(module),
                ...this.owners(module),
                ...this.platform(module),
                ...this.viewComputations(module),
                ...this.typeChecking(module),
            ]),
        ];
    }

    /** Browser globals outside the browser adapters, composition roots and entry points. */
    private platform(module: SourceModule): ArchitectureViolation[] {
        if (Architecture.BROWSER_FOLDERS.some(folder => module.path.startsWith(folder))) return [];
        return module.globals
            .filter(identifier => Architecture.BROWSER_GLOBALS.has(identifier.name))
            .map(identifier => ({
                rule: 'platform',
                file: module.displayPath,
                message: `${module.displayPath} uses the browser global ${identifier.name} (line ${identifier.line}); only browser adapters, composition roots and entry points reach the platform, through the ports.`,
            }));
    }

    /** What a view computes instead of rendering: calls to sort, filter or format, constructions, and built strings. */
    private viewComputations(module: SourceModule): ArchitectureViolation[] {
        if (this.layerOf(module.path)?.name !== 'views') return [];
        const file = module.displayPath;
        const violations: ArchitectureViolation[] = [];
        for (const identifier of module.globals) {
            if (!Architecture.VIEW_GLOBALS.has(identifier.name)) continue;
            violations.push({ rule: 'view', file, message: `${file} uses ${identifier.name} (line ${identifier.line}); a view renders view state, and its view model computes and formats.` });
        }
        for (const expression of module.expressions) {
            const at = `line ${expression.line}`;
            if (expression.kind === 'call' && expression.name !== null && Architecture.VIEW_COMPUTATIONS.has(expression.name)) {
                violations.push({ rule: 'view', file, message: `${file} calls ${expression.name}() (${at}); sorting, filtering and formatting belong in the view model, which hands the view ready-to-render state.` });
            } else if (expression.kind === 'new') {
                violations.push({ rule: 'view', file, message: `${file} constructs ${expression.name ?? 'an object'} (${at}); a view is given its view models and creates nothing.` });
            } else if (expression.kind === 'template literal' || expression.kind === 'concatenation') {
                violations.push({ rule: 'view', file, message: `${file} builds a string with a ${expression.kind} (${at}); the view model provides every string a view shows.` });
            }
        }
        return violations;
    }

    /** Comments that switch type checking off for a file or a line. */
    private typeChecking(module: SourceModule): ArchitectureViolation[] {
        return module.directives.map(directive => ({
            rule: 'type-check',
            file: module.displayPath,
            message: `${module.displayPath} switches type checking off with ${directive.text} (line ${directive.line}); fix the type error instead.`,
        }));
    }

    private placement(module: SourceModule): ArchitectureViolation[] {
        if (this.layerOf(module.path) !== null) return [];
        const folders = Architecture.LAYERS.flatMap(layer => layer.folders.map(folder => `src/${folder}`));
        return [{
            rule: 'layout',
            file: module.displayPath,
            message: `${module.displayPath} is in no layer folder; move it into one of ${Architecture.list(folders)}.`,
        }];
    }

    private dependencies(module: SourceModule): ArchitectureViolation[] {
        const layer = this.layerOf(module.path);
        return layer === null ? [] : module.references.flatMap(reference => this.dependency(module, layer, reference));
    }

    private dependency(module: SourceModule, layer: ArchitectureLayer, reference: SourceReference): ArchitectureViolation[] {
        const file = module.displayPath;
        const at = `(${reference.form}, line ${reference.line})`;
        const violation = (rule: string, message: string): ArchitectureViolation[] => [{ rule, file, message }];
        const specifier = reference.specifier;
        if (specifier === null) {
            return violation('dependency', `${file} has a ${reference.form} whose module is computed (line ${reference.line}); the layer rule can check only a literal path.`);
        }
        if (!specifier.startsWith('.') && !specifier.startsWith('/')) {
            if (layer.packages.includes(specifier)) return [];
            const allowed = layer.packages.length === 0 ? 'no packages' : `only ${Architecture.list(layer.packages.map(name => `'${name}'`))}`;
            return violation('dependency', `${file} imports the package '${specifier}' ${at}, but ${layer.description} may import ${allowed}.`);
        }
        if (reference.form === 'import.meta.glob()' && !Architecture.GLOB_USERS.includes(layer.name)) {
            return violation('dependency', `${file} glob-imports '${specifier}' ${at}; only composition roots and entry points choose files to import.`);
        }
        const target = Architecture.resolve(module.path, specifier, reference.form === 'import.meta.glob()');
        if (target === null) return violation('dependency', `${file} imports '${specifier}' ${at}, which is outside web/src.`);
        if (!target.glob) {
            if (!/\.[A-Za-z0-9]+$/.test(target.path)) {
                return violation('dependency', `${file} imports '${specifier}' ${at} without a file extension; name the file, as in './Role.ts'.`);
            }
            if (!this.fileExists(target.path)) return violation('dependency', `${file} imports '${specifier}' ${at}, which does not exist.`);
        }
        const targetLayer = this.layerOf(target.path);
        if (targetLayer === null) return violation('dependency', `${file} imports '${specifier}' ${at}, which is in no layer folder.`);
        if (targetLayer.name === 'adapters' && !Architecture.ADAPTER_USERS.includes(layer.name)) {
            return violation('adapter', `${file} imports the adapter '${specifier}' ${at}; only composition roots and entry points may import adapters.`);
        }
        if (!layer.mayImport.includes(targetLayer.name)) {
            const allowed = Architecture.list(layer.mayImport.map(name => Architecture.LAYERS.find(other => other.name === name)?.description ?? name));
            return violation('dependency', `${file} imports '${specifier}' ${at} from ${targetLayer.description}, but ${layer.description} may import only ${allowed}.`);
        }
        if (layer.name === 'views' && targetLayer.name === 'presentation'
            && !target.path.startsWith('presentation/viewmodel/') && !Architecture.VIEW_MODEL_BASES.includes(target.path)) {
            return violation('dependency', `${file} imports '${specifier}' ${at}, but views may import only view models, view state and the view-model base classes; formatting belongs in a view model.`);
        }
        return [];
    }

    /**
     * The path relative to src/ that a relative or root-relative specifier names, with any query
     * (such as ?raw) removed, or null when it is outside src/. A glob is reduced to the folder it
     * searches, which decides its layer.
     */
    private static resolve(from: string, specifier: string, glob: boolean): { readonly path: string; readonly glob: boolean } | null {
        const clean = glob ? specifier : specifier.replace(/[?#].*$/, '');
        // Vite resolves a root-relative path from the web package's folder, which holds src/.
        const absolute = clean.startsWith('/') ? posix.normalize(clean) : posix.normalize(posix.join('/src', posix.dirname(from), clean));
        if (!absolute.startsWith('/src/')) return null;
        const path = absolute.slice('/src/'.length);
        const wildcard = glob ? /[*?{[]/.exec(path) : null;
        return wildcard === null ? { path, glob: false } : { path: path.slice(0, wildcard.index), glob: true };
    }

    private owners(module: SourceModule): ArchitectureViolation[] {
        const layer = this.layerOf(module.path);
        if (layer === null) return [];
        if (layer.name === 'entry') return this.entryPoint(module);
        if (layer.name === 'views' && module.isTsx) return this.view(module);
        if (module.path.startsWith(Architecture.RECORD_FOLDER)) {
            return this.singleOwner(module, statement => statement.kind === 'const' && !statement.isFunction, `one constant named ${module.name}`);
        }
        return this.singleOwner(module, statement => statement.kind === 'class' || statement.kind === 'interface', `one class or interface named ${module.name}`);
    }

    /** Exactly one exported owner of the right kind, named after the file, and nothing else. */
    private singleOwner(module: SourceModule, isOwnerKind: (statement: SourceStatement) => boolean, expectation: string): ArchitectureViolation[] {
        const file = module.displayPath;
        const candidates = module.statements.filter(statement => statement.exported && !statement.defaultExport && isOwnerKind(statement));
        const owner = candidates.find(statement => statement.name === module.name) ?? (candidates.length === 1 ? candidates[0] : undefined);
        const violations: ArchitectureViolation[] = [];
        if (owner === undefined) {
            const exported = candidates.map(statement => `${statement.kind} ${statement.name ?? '(anonymous)'}`);
            violations.push({ rule: 'owner', file, message: `${file} must export ${expectation}${exported.length > 0 ? `, but exports ${Architecture.list(exported)}` : ''}.` });
        } else if (owner.name !== module.name) {
            violations.push({ rule: 'owner', file, message: `${file} exports ${owner.kind} ${owner.name ?? '(anonymous)'} (line ${owner.line}), which is not named after the file; name it ${module.name}.` });
        }
        for (const statement of module.statements) {
            if (statement === owner || (owner === undefined && candidates.includes(statement))) continue;
            violations.push(this.extra(module, statement, expectation));
        }
        return violations;
    }

    /** A React view: one exported function component named after the file, and nothing else. */
    private view(module: SourceModule): ArchitectureViolation[] {
        const file = module.displayPath;
        const component = module.statements.find(statement =>
            statement.isFunction && statement.exported && !statement.defaultExport && statement.name === module.name);
        const violations: ArchitectureViolation[] = [];
        if (component === undefined) {
            violations.push({ rule: 'component', file, message: `${file} must export one component named ${module.name}.` });
        }
        for (const statement of module.statements) {
            if (statement === component) continue;
            if (statement.isFunction) {
                violations.push({
                    rule: 'component',
                    file,
                    message: `${file} ${statement.exported ? 'exports' : 'declares'} a second component or function, ${statement.name ?? '(anonymous)'} (line ${statement.line}); a view file holds exactly one component, ${module.name}.`,
                });
            } else {
                violations.push(this.extra(module, statement, `its component ${module.name}`));
            }
        }
        return violations;
    }

    /** An entry point only starts a composition root: no functions or types, and at most one export. */
    private entryPoint(module: SourceModule): ArchitectureViolation[] {
        const file = module.displayPath;
        const violations: ArchitectureViolation[] = [];
        for (const statement of module.statements) {
            const name = statement.name ?? '(anonymous)';
            if (statement.isFunction) {
                violations.push({ rule: 'free-function', file, message: `${file} declares the free function ${name} (line ${statement.line}); an entry point only starts a composition root.` });
            } else if (['class', 'interface', 'type alias', 'enum', 'namespace'].includes(statement.kind)) {
                violations.push({ rule: 'owner', file, message: `${file} declares ${statement.kind} ${name} (line ${statement.line}); types belong in files of their own, not in an entry point.` });
            } else if (statement.kind === 're-export' || statement.defaultExport) {
                violations.push(this.extra(module, statement, 'one named export'));
            }
        }
        const exported = module.statements.filter(statement => statement.exported);
        if (exported.length > 1) {
            violations.push({
                rule: 'owner',
                file,
                message: `${file} exports ${exported.length} names (${exported.map(statement => statement.name ?? statement.kind).join(', ')}); an entry point exports at most one.`,
            });
        }
        return violations;
    }

    /** A statement that a file declares besides its owner. */
    private extra(module: SourceModule, statement: SourceStatement, expectation: string): ArchitectureViolation {
        const file = module.displayPath;
        const where = `(line ${statement.line})`;
        const name = statement.name ?? '(anonymous)';
        if (statement.isFunction) {
            return {
                rule: 'free-function',
                file,
                message: `${file} ${statement.exported ? 'exports' : 'declares'} the free function ${name} ${where}; put the behaviour in a method of a named class.`,
            };
        }
        if (statement.kind === 're-export') {
            return { rule: 'owner', file, message: `${file} re-exports '${name}' ${where}; a file exports only ${expectation}.` };
        }
        if (statement.defaultExport) {
            return { rule: 'owner', file, message: `${file} has a default export ${where}; export ${expectation} by name.` };
        }
        if (statement.kind === 'export list') {
            return { rule: 'owner', file, message: `${file} exports { ${name} } ${where}; a file exports only ${expectation}.` };
        }
        if (statement.kind === 'statement') {
            return { rule: 'owner', file, message: `${file} runs code when it loads (${name}, ${where.slice(1, -1)}); a module declares only ${expectation}.` };
        }
        return {
            rule: 'owner',
            file,
            message: `${file} ${statement.exported ? 'exports' : 'declares'} ${statement.kind} ${name} ${where} besides ${expectation}; keep one named type per file.`,
        };
    }

    /** "a", "a and b", "a, b and c". */
    private static list(items: readonly string[]): string {
        return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
    }
}
