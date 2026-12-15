import { Transform, type TransformCallback } from 'node:stream';

/**
 * A node --test reporter that fails the run when the test gates did not run: when no test ran at
 * all (the pattern in package.json matched no file), or when the architecture conformance or résumé
 * provenance suite reported no test. Without it, a renamed folder or file suffix would let
 * `npm run check`, scripts/build.py and CI pass with the gates silently gone. It writes nothing
 * else; the spec reporter prints the results.
 */
class TestRunGuard extends Transform {
    /** The suites that must report at least one test, by their path under web/. */
    static readonly REQUIRED: readonly string[] = Object.freeze([
        'test/architecture/ArchitectureConformance.test.ts',
        'test/content/ResumeProvenance.test.ts',
    ]);

    private tests = 0;
    private readonly reported = new Set<string>();

    constructor() {
        super({ writableObjectMode: true });
    }

    override _transform(event: { readonly type: string; readonly data?: { readonly file?: string } }, _encoding: BufferEncoding, done: TransformCallback): void {
        if (event.type === 'test:pass' || event.type === 'test:fail') {
            this.tests++;
            const file = event.data?.file?.split('\\').join('/');
            for (const suite of TestRunGuard.REQUIRED) if (file?.endsWith(`/${suite}`)) this.reported.add(suite);
        }
        done();
    }

    override _flush(done: TransformCallback): void {
        const missing = TestRunGuard.REQUIRED.filter(suite => !this.reported.has(suite));
        if (this.tests > 0 && missing.length === 0) {
            done();
            return;
        }
        process.exitCode = 1;
        const reason = this.tests === 0
            ? 'No tests ran: the test pattern in web/package.json matched no test file.'
            : `These test gates did not run: ${missing.join(', ')}.`;
        done(null, `${reason} The check fails rather than pass without its gates.\n`);
    }
}

export default new TestRunGuard();
