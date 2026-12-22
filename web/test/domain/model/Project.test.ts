import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Link } from '../../../src/domain/model/Link.ts';
import { Project } from '../../../src/domain/model/Project.ts';

describe('Project', () => {
    const website = new Link('Website', '/touche/');

    it('describes an app with its anchor, icon and technologies', () => {
        const app = new Project({
            id: 'touche',
            name: 'Touché',
            icon: '/touche/assets/touche-icon.png',
            builtWith: 'Kotlin, Jetpack Compose and Room',
            description: 'A notification manager for Android.',
            links: [website],
        });
        assert.deepEqual([app.id, app.name, app.icon, app.builtWith], ['touche', 'Touché', '/touche/assets/touche-icon.png', 'Kotlin, Jetpack Compose and Room']);
        assert.equal(app.links[0], website);
        assert.ok(Object.isFrozen(app) && Object.isFrozen(app.links));
    });

    it('describes a library or experiment by name alone', () => {
        const experiment = new Project({ name: 'Startup', description: 'A Kotlin Multiplatform library.', links: [new Link('Source', 'https://github.com/kunal26das/startup')] });
        assert.deepEqual([experiment.id, experiment.icon, experiment.builtWith], [null, null, null]);
        const explicit = new Project({ id: null, name: 'DOOM', icon: null, builtWith: null, description: 'A port.', links: [new Link('Play', '/doom/')] });
        assert.deepEqual([explicit.id, explicit.icon, explicit.builtWith], [null, null, null]);
    });

    it('requires at least one link', () => {
        assert.throws(() => new Project({ name: 'Startup', description: 'A library.', links: [] }), { message: 'Project "Startup" links must not be empty.' });
    });

    it('rejects an icon outside the site, an unusable anchor and blank text', () => {
        const base = { name: 'Yify', description: 'Movie discovery.', links: [website] };
        assert.throws(() => new Project({ ...base, icon: 'yify-icon.png' }), { message: /Project "Yify" icon must be a path/ });
        assert.throws(() => new Project({ ...base, icon: 'https://example.com/icon.png' }), RangeError);
        assert.throws(() => new Project({ ...base, id: '1-yify' }), { message: /Project "Yify" id must be an anchor id/ });
        assert.throws(() => new Project({ ...base, builtWith: ' ' }), { message: /Project "Yify" technologies/ });
        assert.throws(() => new Project({ ...base, name: '' }), { message: /Project name must be non-blank/ });
        assert.throws(() => new Project({ ...base, description: '' }), { message: /Project "Yify" description/ });
    });
});
