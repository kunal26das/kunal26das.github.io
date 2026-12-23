import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Architecture } from './Architecture.ts';
import type { ArchitectureViolation } from './ArchitectureViolation.ts';
import { SourceModule } from './SourceModule.ts';
import { SourceProgram } from './SourceProgram.ts';
import type { SourceExpression } from './SourceExpression.ts';
import type { SourceReference } from './SourceReference.ts';
import type { SourceStatement } from './SourceStatement.ts';

const webRoot = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));

/** The messages of the violations of one rule, for an assertion that lists them all when it fails. */
const messages = (violations: readonly ArchitectureViolation[], rule: string): string[] =>
    violations.filter(violation => violation.rule === rule).map(violation => violation.message);

const expectNone = (violations: readonly ArchitectureViolation[], rule: string, what: string): void => {
    const found = messages(violations, rule);
    assert.deepEqual(found, [], `${found.length} ${what}:\n  - ${found.join('\n  - ')}`);
};

describe('The web source follows the architecture in design.md', () => {
    let program: SourceProgram;
    let violations: readonly ArchitectureViolation[];

    before(() => {
        program = SourceProgram.read(webRoot);
        const architecture = new Architecture(path => existsSync(join(program.sourceRoot, path)));
        violations = architecture.check(program.modules, program.otherFiles, program.uncompiledFiles, program.links);
    });

    it('reads every TypeScript file under src/', () => {
        assert.ok(program.modules.length > 100, `only ${program.modules.length} modules were read`);
        assert.ok(program.modules.some(module => module.path === 'domain/model/Role.ts'));
        assert.ok(program.modules.some(module => module.path === 'presentation/react/HomePage.tsx'));
    });

    it('keeps every file, in TypeScript, in a layer folder', () => {
        expectNone(violations, 'layout', 'files are misplaced');
    });

    it('points every import inward, as the layer table allows', () => {
        expectNone(violations, 'dependency', 'imports break the layer rule');
    });

    it('imports adapters only in composition roots and entry points', () => {
        expectNone(violations, 'adapter', 'imports choose an implementation outside a composition root');
    });

    it('gives each file exactly one named owner, named after the file', () => {
        expectNone(violations, 'owner', 'files hold something besides their owner');
    });

    it('declares no free functions outside view components', () => {
        expectNone(violations, 'free-function', 'free functions were found');
    });

    it('exports exactly one component, named after the file, from each view file', () => {
        expectNone(violations, 'component', 'view files break the one-component rule');
    });

    it('reaches browser globals only in browser adapters, composition roots and entry points', () => {
        expectNone(violations, 'platform', 'files outside the browser adapters use browser globals');
    });

    it('keeps views to rendering view state: no sorting, filtering, formatting or string building', () => {
        expectNone(violations, 'view', 'views compute what their view models should provide');
    });

    it('never switches type checking off', () => {
        expectNone(violations, 'type-check', 'files switch type checking off');
    });
});

describe('Architecture', () => {
    const files = new Set([
        'domain/model/Role.ts',
        'domain/model/Period.ts',
        'application/usecase/ToggleTheme.ts',
        'adapters/browser/LocalStorageThemePreferenceStore.ts',
        'adapters/content/record/experience.ts',
        'presentation/common/DateFormatter.ts',
        'presentation/common/ViewModel.ts',
        'presentation/viewmodel/HomeViewModel.ts',
        'presentation/viewmodel/state/HomeViewState.ts',
        'presentation/react/LinkRow.tsx',
        'composition/ServerComposition.tsx',
    ]);
    const architecture = new Architecture(path => files.has(path));
    const owner = (name: string, kind = 'class', line = 3): SourceStatement =>
        ({ kind, name, exported: true, defaultExport: false, isFunction: kind === 'function', line });
    const imports = (specifier: string | null, form = 'import', line = 1): SourceReference => ({ specifier, form, line });
    const module = (
        path: string,
        references: readonly SourceReference[],
        statements?: readonly SourceStatement[],
        usage: ConstructorParameters<typeof SourceModule>[4] = {},
    ): SourceModule => {
        const name = (path.split('/').pop() ?? '').replace(/\.tsx?$/, '');
        return new SourceModule(path, references, statements ?? [owner(name, path.endsWith('.tsx') ? 'function' : 'class')], [], usage);
    };
    const uses = (name: string, line = 5): { readonly name: string; readonly line: number } => ({ name, line });
    const computes = (kind: string, name: string | null = null, line = 7): SourceExpression => ({ kind, name, line });
    const check = (...modules: SourceModule[]): ArchitectureViolation[] => architecture.check(modules);

    it('fails a domain file that imports a view model, naming the file and the import', () => {
        const found = check(module('domain/model/Role.ts', [imports('../../presentation/viewmodel/HomeViewModel.ts', 'import type', 4)]));
        assert.deepEqual(found.map(violation => violation.rule), ['dependency']);
        assert.equal(found[0]?.file, 'src/domain/model/Role.ts');
        assert.match(found[0]?.message ?? '', /^src\/domain\/model\/Role\.ts imports '\.\.\/\.\.\/presentation\/viewmodel\/HomeViewModel\.ts' \(import type, line 4\)/);
        assert.match(found[0]?.message ?? '', /the domain may import only the domain/);
    });

    it('fails a view model that imports a browser adapter, naming the file and the adapter', () => {
        const found = check(module('presentation/viewmodel/HomeViewModel.ts', [imports('../../adapters/browser/LocalStorageThemePreferenceStore.ts')]));
        assert.deepEqual(found.map(violation => violation.rule), ['adapter']);
        assert.match(found[0]?.message ?? '', /^src\/presentation\/viewmodel\/HomeViewModel\.ts imports the adapter '\.\.\/\.\.\/adapters\/browser\/LocalStorageThemePreferenceStore\.ts'/);
        assert.match(found[0]?.message ?? '', /only composition roots and entry points may import adapters/);
    });

    it('lets composition roots import every layer, adapters included', () => {
        assert.deepEqual(check(module('composition/ServerComposition.tsx', [
            imports('react', 'import type'),
            imports('react-dom/server'),
            imports('../adapters/browser/LocalStorageThemePreferenceStore.ts'),
            imports('../presentation/react/LinkRow.tsx'),
            imports('../domain/model/Role.ts'),
        ], [owner('ServerComposition')])), []);
    });

    it('checks every form of reference, not only import declarations', () => {
        for (const form of ['side-effect import', 'export … from', 'export * from', 'dynamic import()', 'import() type', 'require()', 'import = require()', 'import.meta.glob()']) {
            const found = check(module('domain/model/Role.ts', [imports('../../presentation/viewmodel/HomeViewModel.ts', form)]));
            assert.equal(found.filter(violation => violation.rule === 'dependency').length, 1, form);
        }
        const glob = check(module('composition/ServerComposition.tsx', [imports('../adapters/content/article/*.html', 'import.meta.glob()')], [owner('ServerComposition')]));
        assert.deepEqual(glob, [], 'a composition root may glob-import content');
        const outside = check(module('composition/ServerComposition.tsx', [imports('../../../outside/*.html', 'import.meta.glob()')], [owner('ServerComposition')]));
        assert.match(outside[0]?.message ?? '', /which is outside web\/src/);
    });

    it('lets only composition roots and entry points glob-import files', () => {
        const found = check(module('presentation/viewmodel/HomeViewModel.ts', [imports('../../adapters/browser/*.ts', 'import.meta.glob()', 9)]));
        assert.deepEqual(found.map(violation => violation.rule), ['dependency']);
        assert.equal(found[0]?.message, "src/presentation/viewmodel/HomeViewModel.ts glob-imports '../../adapters/browser/*.ts' (import.meta.glob(), line 9); only composition roots and entry points choose files to import.");
    });

    it('fails a computed specifier, a missing file, a path outside src/ and a missing extension', () => {
        const found = check(module('domain/model/Role.ts', [
            imports(null, 'dynamic import()'),
            imports('./Missing.ts'),
            imports('../../../test/fixture/PortfolioFixture.ts'),
            imports('./Period'),
        ]));
        assert.equal(found.length, 4);
        assert.match(found[0]?.message ?? '', /whose module is computed/);
        assert.match(found[1]?.message ?? '', /which does not exist/);
        assert.match(found[2]?.message ?? '', /which is outside web\/src/);
        assert.match(found[3]?.message ?? '', /without a file extension/);
    });

    it('allows each layer only its packages', () => {
        assert.deepEqual(check(module('presentation/react/LinkRow.tsx', [imports('react')])), []);
        const found = check(
            module('domain/model/Role.ts', [imports('react')]),
            module('adapters/browser/LocalStorageThemePreferenceStore.ts', [imports('node:fs')]),
            module('presentation/react/LinkRow.tsx', [imports('react-dom/client')]),
        );
        assert.deepEqual(found.map(violation => violation.file), [
            'src/domain/model/Role.ts',
            'src/adapters/browser/LocalStorageThemePreferenceStore.ts',
            'src/presentation/react/LinkRow.tsx',
        ]);
        assert.match(found[0]?.message ?? '', /imports the package 'react' \(import, line 1\), but the domain may import no packages/);
    });

    it('lets views import view models, view state and the view-model base class, but not formatters', () => {
        assert.deepEqual(check(module('presentation/react/LinkRow.tsx', [
            imports('../viewmodel/HomeViewModel.ts', 'import type'),
            imports('../viewmodel/state/HomeViewState.ts', 'import type'),
            imports('../common/ViewModel.ts', 'import type'),
        ])), []);
        const found = check(module('presentation/react/LinkRow.tsx', [imports('../common/DateFormatter.ts')]));
        assert.deepEqual(found.map(violation => violation.rule), ['dependency']);
        assert.match(found[0]?.message ?? '', /views may import only view models, view state and the view-model base classes/);
    });

    it('fails a file outside the layer folders, files that are not TypeScript, and symbolic links', () => {
        const found = architecture.check(
            [module('utils/Strings.ts', [])],
            ['adapters/content/article/x.html', 'entry/legacy.js', 'adapters/content/record/legacy.js', 'presentation/react/page.html'],
            ['domain/model/Stray.ts'],
            ['presentation/viewmodel/LocalStorageThemePreferenceStore.ts'],
        );
        assert.deepEqual(found.map(violation => [violation.rule, violation.file]), [
            ['layout', 'src/entry/legacy.js'],
            ['layout', 'src/adapters/content/record/legacy.js'],
            ['layout', 'src/presentation/react/page.html'],
            ['layout', 'src/domain/model/Stray.ts'],
            ['layout', 'src/presentation/viewmodel/LocalStorageThemePreferenceStore.ts'],
            ['layout', 'src/utils/Strings.ts'],
        ]);
        assert.match(found[4]?.message ?? '', /is a symbolic link; a linked file would sit in two layers at once/);
    });

    it('fails an extra exported type or free function in a domain file, naming the extra export', () => {
        const found = check(module('domain/model/Role.ts', [], [
            owner('Role'),
            owner('RoleBuilder', 'class', 40),
            owner('formatRole', 'function', 52),
            { kind: 'const', name: 'helper', exported: false, defaultExport: false, isFunction: true, line: 60 },
        ]));
        assert.deepEqual(found.map(violation => violation.rule), ['owner', 'free-function', 'free-function']);
        assert.equal(found[0]?.message, 'src/domain/model/Role.ts exports class RoleBuilder (line 40) besides one class or interface named Role; keep one named type per file.');
        assert.equal(found[1]?.message, 'src/domain/model/Role.ts exports the free function formatRole (line 52); put the behaviour in a method of a named class.');
        assert.match(found[2]?.message ?? '', /declares the free function helper \(line 60\)/);
    });

    it('fails an owner that is missing, misnamed, a type alias or a default export', () => {
        assert.match(check(module('domain/model/Role.ts', [], []))[0]?.message ?? '', /must export one class or interface named Role/);
        assert.match(check(module('domain/model/Role.ts', [], [owner('Position')]))[0]?.message ?? '', /exports class Position \(line 3\), which is not named after the file; name it Role/);
        assert.deepEqual(
            check(module('domain/model/Role.ts', [], [owner('Role', 'type alias')])).map(violation => violation.message),
            ['src/domain/model/Role.ts must export one class or interface named Role.', 'src/domain/model/Role.ts exports type alias Role (line 3) besides one class or interface named Role; keep one named type per file.'],
        );
        const defaulted = check(module('domain/model/Role.ts', [], [owner('Role'), { ...owner('Role'), defaultExport: true }]));
        assert.match(defaulted[0]?.message ?? '', /has a default export/);
    });

    it('fails a private second type and code that runs on load', () => {
        const found = check(module('composition/ServerComposition.tsx', [], [
            { kind: 'type alias', name: 'Props', exported: false, defaultExport: false, isFunction: false, line: 11 },
            owner('ServerComposition'),
            { kind: 'statement', name: 'ExpressionStatement', exported: false, defaultExport: false, isFunction: false, line: 90 },
        ]));
        assert.deepEqual(found.map(violation => violation.message), [
            'src/composition/ServerComposition.tsx declares type alias Props (line 11) besides one class or interface named ServerComposition; keep one named type per file.',
            'src/composition/ServerComposition.tsx runs code when it loads (ExpressionStatement, line 90); a module declares only one class or interface named ServerComposition.',
        ]);
    });

    it('expects a content record to export one constant named after the file', () => {
        assert.deepEqual(check(module('adapters/content/record/experience.ts', [], [owner('experience', 'const')])), []);
        const found = check(module('adapters/content/record/experience.ts', [], [owner('experience', 'const'), owner('roles', 'const', 20)]));
        assert.deepEqual(found.map(violation => violation.message), [
            'src/adapters/content/record/experience.ts exports const roles (line 20) besides one constant named experience; keep one named type per file.',
        ]);
        const mutable = check(module('adapters/content/record/experience.ts', [], [owner('experience', 'let')]));
        assert.deepEqual(mutable.map(violation => violation.message), [
            'src/adapters/content/record/experience.ts must export one constant named experience.',
            'src/adapters/content/record/experience.ts exports let experience (line 3) besides one constant named experience; keep one named type per file.',
        ]);
    });

    it('fails a second component in a view file, naming the file and the component', () => {
        const found = check(module('presentation/react/LinkRow.tsx', [], [owner('LinkRow', 'function'), owner('LinkList', 'function', 14)]));
        assert.deepEqual(found.map(violation => [violation.rule, violation.message]), [
            ['component', 'src/presentation/react/LinkRow.tsx exports a second component or function, LinkList (line 14); a view file holds exactly one component, LinkRow.'],
        ]);
        assert.match(check(module('presentation/react/LinkRow.tsx', [], [owner('Links', 'function')]))[0]?.message ?? '', /must export one component named LinkRow/);
    });

    it('fails a type or constant declared in a view file besides its component', () => {
        const found = check(module('presentation/react/LinkRow.tsx', [], [owner('LinkRow', 'function'), owner('LinkRowProps', 'interface', 12)]));
        assert.deepEqual(found.map(violation => [violation.rule, violation.message]), [
            ['owner', 'src/presentation/react/LinkRow.tsx exports interface LinkRowProps (line 12) besides its component LinkRow; keep one named type per file.'],
        ]);
    });

    it('fails browser globals outside the browser adapters, composition roots and entry points', () => {
        const found = check(
            module('domain/model/Role.ts', [], undefined, { globals: [uses('globalThis', 34)] }),
            module('presentation/viewmodel/HomeViewModel.ts', [], undefined, { globals: [uses('window', 62), uses('Date', 63)] }),
            module('presentation/react/LinkRow.tsx', [], undefined, { globals: [uses('location', 7)] }),
            module('adapters/content/record/experience.ts', [], [owner('experience', 'const')], { globals: [uses('localStorage')] }),
        );
        assert.deepEqual(found.map(violation => [violation.rule, violation.file]), [
            ['platform', 'src/domain/model/Role.ts'],
            ['platform', 'src/presentation/viewmodel/HomeViewModel.ts'],
            ['platform', 'src/presentation/react/LinkRow.tsx'],
            ['platform', 'src/adapters/content/record/experience.ts'],
        ]);
        assert.equal(found[0]?.message, 'src/domain/model/Role.ts uses the browser global globalThis (line 34); only browser adapters, composition roots and entry points reach the platform, through the ports.');
        assert.deepEqual(check(
            module('adapters/browser/LocalStorageThemePreferenceStore.ts', [], undefined, { globals: [uses('localStorage')] }),
            module('composition/ServerComposition.tsx', [], [owner('ServerComposition')], { globals: [uses('document')] }),
            module('entry/client.tsx', [], [], { globals: [uses('window')] }),
        ), []);
    });

    it('fails a view that sorts, filters, formats, constructs or builds strings, and lets it map and call commands', () => {
        const found = check(module('presentation/react/LinkRow.tsx', [], undefined, {
            globals: [uses('Date', 3)],
            expressions: [
                computes('call', 'map', 4),
                computes('call', 'copy', 5),
                computes('call', 'sort', 6),
                computes('call', 'filter', 7),
                computes('call', 'toLocaleDateString', 8),
                computes('new', 'Date', 9),
                computes('template literal', null, 10),
                computes('concatenation', null, 11),
            ],
        }));
        assert.deepEqual(found.map(violation => violation.rule), ['view', 'view', 'view', 'view', 'view', 'view', 'view']);
        assert.deepEqual(found.map(violation => violation.message), [
            'src/presentation/react/LinkRow.tsx uses Date (line 3); a view renders view state, and its view model computes and formats.',
            'src/presentation/react/LinkRow.tsx calls sort() (line 6); sorting, filtering and formatting belong in the view model, which hands the view ready-to-render state.',
            'src/presentation/react/LinkRow.tsx calls filter() (line 7); sorting, filtering and formatting belong in the view model, which hands the view ready-to-render state.',
            'src/presentation/react/LinkRow.tsx calls toLocaleDateString() (line 8); sorting, filtering and formatting belong in the view model, which hands the view ready-to-render state.',
            'src/presentation/react/LinkRow.tsx constructs Date (line 9); a view is given its view models and creates nothing.',
            'src/presentation/react/LinkRow.tsx builds a string with a template literal (line 10); the view model provides every string a view shows.',
            'src/presentation/react/LinkRow.tsx builds a string with a concatenation (line 11); the view model provides every string a view shows.',
        ]);
        assert.deepEqual(check(module('presentation/viewmodel/HomeViewModel.ts', [], undefined, { expressions: [computes('call', 'sort'), computes('template literal')] })), [], 'view models may compute');
    });

    it('fails a comment that switches type checking off', () => {
        const found = check(module('domain/model/Period.ts', [], [owner('Period')], { directives: [{ text: '@ts-nocheck', line: 1 }, { text: '@ts-expect-error', line: 7 }] }));
        assert.deepEqual(found.map(violation => [violation.rule, violation.message]), [
            ['type-check', 'src/domain/model/Period.ts switches type checking off with @ts-nocheck (line 1); fix the type error instead.'],
            ['type-check', 'src/domain/model/Period.ts switches type checking off with @ts-expect-error (line 7); fix the type error instead.'],
        ]);
    });

    it('expects an entry point to declare no functions or types and to export at most one name', () => {
        assert.deepEqual(check(module('entry/server.tsx', [imports('../composition/ServerComposition.tsx')], [
            { kind: 'const', name: 'composition', exported: false, defaultExport: false, isFunction: false, line: 9 },
            owner('server', 'const', 16),
        ])), []);
        const found = check(module('entry/server.tsx', [], [owner('render', 'function', 4), owner('Route', 'interface', 8), owner('feed', 'const', 12)]));
        assert.deepEqual(found.map(violation => violation.rule), ['free-function', 'owner', 'owner']);
        const exported = check(module('entry/static-pages.ts', [], [
            { kind: 're-export', name: '../adapters/browser/LocalStorageThemePreferenceStore.ts', exported: true, defaultExport: false, isFunction: false, line: 3 },
            { kind: 'default export', name: null, exported: true, defaultExport: true, isFunction: false, line: 5 },
            { kind: 'const', name: 'Boot', exported: false, defaultExport: false, isFunction: true, line: 7 },
        ]));
        assert.deepEqual(exported.map(violation => violation.message), [
            "src/entry/static-pages.ts re-exports '../adapters/browser/LocalStorageThemePreferenceStore.ts' (line 3); a file exports only one named export.",
            'src/entry/static-pages.ts has a default export (line 5); export one named export by name.',
            'src/entry/static-pages.ts declares the free function Boot (line 7); an entry point only starts a composition root.',
            'src/entry/static-pages.ts exports 2 names (../adapters/browser/LocalStorageThemePreferenceStore.ts, default export); an entry point exports at most one.',
        ]);
    });
});

describe('SourceProgram', () => {
    let root: string;
    let program: SourceProgram;

    before(() => {
        root = realpathSync(mkdtempSync(join(tmpdir(), 'web-architecture-')));
        const write = (path: string, text: string): void => {
            mkdirSync(dirname(join(root, path)), { recursive: true });
            writeFileSync(join(root, path), text);
        };
        write('tsconfig.json', JSON.stringify({
            compilerOptions: { module: 'nodenext', moduleResolution: 'nodenext', jsx: 'react-jsx', allowImportingTsExtensions: true, noEmit: true, strict: true },
            include: ['src/**/*.ts', 'src/**/*.tsx'],
        }));
        write('src/domain/model/Sample.tsx', [
            "import type { A } from '../a.ts';",
            "import { B, type C } from \"../b.ts\";",
            "import '../side-effect.ts';",
            "import body from '../body.html?raw';",
            "export * from '../star.ts';",
            "export { D } from '../d.ts';",
            "type G = import('../g.ts').G;",
            "const lazy = () => import('../h.ts');",
            "const bodies = import.meta.glob(['../i/*.html', '!../i/draft.html'], { eager: true });",
            "const legacy = require('../j.ts');",
            'const computed = import(`../k-${1}.ts`);',
            "// Not an import: import('../comment.ts')",
            "const text = <p>Don't import('../jsx-text.ts'); it’s text</p>;",
            'export function Sample() { return null; }',
            'export class Owner {}',
            'console.log(lazy, bodies, legacy, computed, text);',
            'const Boot = class {};',
            'const cast = (() => 1) as () => number;',
            "const rebased = import.meta.glob('./*.ts', { base: '../../adapters/browser/', eager: true });",
            'export const facade = { routes: [], render(route: unknown) { return String(route); } };',
            'const data = { name: "plain", count: 2, nested: { list: [1] } };',
            'const handlers = { onLoad: () => data };',
            '',
        ].join('\n'));
        write('src/presentation/react/Usage.tsx', [
            "import { useState } from 'react';",
            'const document = 1;',
            "// @ts-expect-error: the sample needs a directive",
            'export function Usage({ items }: { items: string[] }) {',
            '    const [count] = useState(0);',
            "    return <p title={`${count}`} onClick={() => window.localStorage.setItem('k', String(count + document))}>{items.sort().map(item => <b key={item}>{item}</b>)}{new Date().getFullYear()}</p>;",
            '}',
            '',
        ].join('\n'));
        write('src/presentation/react/Copy.tsx', "export function Copy() { return <p title=\"Seven years\" className=\"x14\" data-n=\"9\">{'Built with: '}<img alt={'Read out'} width=\"64\" />A 71-file layer</p>; }\n");
        write('src/adapters/content/article/sample.html', '<p>Body</p>');
        write('src/entry/legacy.js', 'export {};');
        mkdirSync(join(root, 'src/adapters/browser'), { recursive: true });
        write('src/adapters/browser/Store.ts', 'export class Store {}\n');
        symlinkSync('../../adapters/browser/Store.ts', join(root, 'src/presentation/react/Store.ts'));
        program = SourceProgram.read(root);
    });

    after(() => {
        rmSync(root, { recursive: true, force: true });
    });

    it('finds every kind of module reference, with its form and line, and nothing in comments or JSX text', () => {
        const sample = program.modules.find(module => module.path === 'domain/model/Sample.tsx');
        assert.ok(sample);
        assert.deepEqual(sample.references.map(reference => [reference.form, reference.specifier, reference.line]), [
            ['import type', '../a.ts', 1],
            ['import', '../b.ts', 2],
            ['side-effect import', '../side-effect.ts', 3],
            ['import', '../body.html?raw', 4],
            ['export * from', '../star.ts', 5],
            ['export … from', '../d.ts', 6],
            ['import() type', '../g.ts', 7],
            ['dynamic import()', '../h.ts', 8],
            ['import.meta.glob()', '../i/*.html', 9],
            ['require()', '../j.ts', 10],
            ['dynamic import()', null, 11],
            ['import.meta.glob()', '../../adapters/browser/*.ts', 19],
        ]);
    });

    it('lists top-level statements with their kind, name, export and whether they are functions', () => {
        const sample = program.modules.find(module => module.path === 'domain/model/Sample.tsx');
        assert.deepEqual(sample?.statements.map(statement => [statement.kind, statement.name, statement.exported, statement.isFunction, statement.line]), [
            ['re-export', '../star.ts', true, false, 5],
            ['re-export', '../d.ts', true, false, 6],
            ['type alias', 'G', false, false, 7],
            ['const', 'lazy', false, true, 8],
            ['const', 'bodies', false, false, 9],
            ['const', 'legacy', false, false, 10],
            ['const', 'computed', false, false, 11],
            ['const', 'text', false, false, 13],
            ['function', 'Sample', true, true, 14],
            ['class', 'Owner', true, false, 15],
            ['statement', 'ExpressionStatement', false, false, 16],
            ['const', 'Boot', false, true, 17],
            ['const', 'cast', false, true, 18],
            ['const', 'rebased', false, false, 19],
            ['const', 'facade', true, true, 20],
            ['const', 'data', false, false, 21],
            ['const', 'handlers', false, true, 22],
        ]);
    });

    it('finds the globals a file uses, but not the names it declares, its members or its JSX tags', () => {
        const usage = program.modules.find(module => module.path === 'presentation/react/Usage.tsx');
        assert.deepEqual(usage?.globals.map(identifier => [identifier.name, identifier.line]), [
            ['window', 6],
            ['String', 6],
            ['Date', 6],
        ]);
    });

    it('finds the calls, constructions, template literals and concatenations a file makes', () => {
        const usage = program.modules.find(module => module.path === 'presentation/react/Usage.tsx');
        assert.deepEqual(usage?.expressions.map(expression => [expression.kind, expression.name]), [
            ['call', 'useState'],
            ['template literal', null],
            ['call', 'setItem'],
            ['call', 'String'],
            ['concatenation', null],
            ['call', 'map'],
            ['call', 'sort'],
            ['call', 'getFullYear'],
            ['new', 'Date'],
        ]);
    });

    it('finds comments that switch type checking off', () => {
        const usage = program.modules.find(module => module.path === 'presentation/react/Usage.tsx');
        assert.deepEqual(usage?.directives, [{ text: '@ts-expect-error', line: 3 }]);
    });

    it('keeps the JSX text of the markup, with its line', () => {
        const sample = program.modules.find(module => module.path === 'domain/model/Sample.tsx');
        assert.deepEqual(sample?.texts, [{ text: "Don't import('../jsx-text.ts'); it’s text", line: 13 }]);
    });

    it('also keeps string literals written as JSX children and the text of copy attributes, but not markup attributes', () => {
        const copy = program.modules.find(module => module.path === 'presentation/react/Copy.tsx');
        assert.deepEqual(copy?.texts.map(text => [text.text, text.line]), [
            ['Seven years', 1],
            ['Built with: ', 1],
            ['Read out', 1],
            ['A 71-file layer', 1],
        ]);
    });

    it('lists the files under src/ that are not TypeScript modules, and the symbolic links', () => {
        assert.deepEqual(program.otherFiles, ['adapters/content/article/sample.html', 'entry/legacy.js']);
        assert.deepEqual(program.uncompiledFiles, []);
        assert.deepEqual(program.links, ['presentation/react/Store.ts']);
    });
});
