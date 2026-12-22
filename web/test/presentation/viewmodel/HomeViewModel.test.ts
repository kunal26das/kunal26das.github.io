import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HomeViewModel } from '../../../src/presentation/viewmodel/HomeViewModel.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const home = (overrides: Record<string, unknown> = {}): HomeViewModel => new HomeViewModel({
    ...PresentationFixture.pageTools(),
    overview: PresentationFixture.overview(overrides),
    articles: PresentationFixture.listArticles(),
    dates: PresentationFixture.dates(),
    fits: PresentationFixture.fits(),
    copy: PresentationFixture.homeCopy(),
});

describe('HomeViewModel', () => {
    it('puts the header island on the homepage and leaves the footer unmarked', () => {
        const state = home().state;
        assert.deepEqual(state.header, { name: 'SiteHeader', props: { page: 'home' } });
        assert.ok(state.footer.links.every(link => link.current === undefined));
        assert.equal(state.footer.copyright, '© 2026 Ada Example, Pune');
    });

    it('offers the email address as text and as a mailto: link, and the profiles', () => {
        const state = home().state;
        assert.deepEqual(state.contact.email, { label: 'ada@example.com', href: 'mailto:ada@example.com' });
        assert.deepEqual(state.hero.email, { label: 'Email me', href: 'mailto:ada@example.com' });
        assert.deepEqual(state.profiles, [
            { label: 'LinkedIn', href: 'https://linkedin.com/in/ada' },
            { label: 'GitHub', href: 'https://github.com/ada' },
        ]);
    });

    it('names Kunal in the hero from the profile, beside the role line, and takes every other word from the page’s copy', () => {
        const state = home().state;
        assert.deepEqual([state.hero.name, state.hero.role, state.hero.title, state.hero.lede], ['Ada Example', 'Platform Engineer, Pune', 'Platforms.', 'Six years of platforms.']);
        assert.deepEqual(state.hero.resume, { label: 'Read my résumé', href: '/resume/' });
        assert.deepEqual([state.experience.title, state.experience.intro], ['Experience', 'Roles.']);
        assert.deepEqual(state.experience.more, { label: 'The full record', href: '/resume/' });
        assert.deepEqual([state.projects.title, state.projects.appsTitle, state.projects.experimentsTitle], ['Projects', 'Apps on Google Play', 'Libraries']);
        assert.deepEqual([state.writing.all, state.writing.feed], [{ label: 'All writing', href: '/blog/' }, { label: 'RSS feed', href: '/feed.xml' }]);
        assert.equal(state.writing.outline, 'In this article');
        assert.deepEqual(
            [state.about.lead, state.about.text, state.about.educationTitle, state.about.degree, state.about.school, state.about.skillsTitle],
            ['About me.', 'Simpler code.', 'Education', 'B.Tech', 'Example University, 2015 to 2019', 'Skills'],
        );
        assert.deepEqual([state.contact.title, state.contact.meta], ['Get in touch', 'Pune, India.']);
        assert.deepEqual(state.contact.resume, { label: 'Résumé', href: '/resume/' });
    });

    it('gives the hero one big figure, sized by its own width', () => {
        assert.deepEqual(home().state.hero.rank, { value: '#1', text: 'contributor at Acme.', fit: 0.88 });
    });

    it('tells the city’s time through an island, from the profile’s city and time zone', () => {
        assert.deepEqual(home().state.hero.city, {
            name: 'LocalTime',
            props: { city: 'Pune', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } },
        });
    });

    it('describes the page: its address, file, stylesheets, body class and metadata', () => {
        const page = home().page;
        assert.deepEqual([page.path, page.file, page.styles, page.bodyClass], ['/', 'index.html', ['/assets/site.css', '/assets/home.css'], 'home-page']);
        assert.equal(page.metadata.title, 'Ada Example — Platform Engineer | Pune');
        assert.equal(page.metadata.description, 'Ada Example builds platforms at Acme and Globex.');
    });

    it('assembles the platform stack from the base upwards, each layer linking to its evidence and naming its work', () => {
        const stack = home().state.stack;
        assert.deepEqual([stack.title, stack.subtitle], ['The Acme app,', 'where I work now']);
        assert.deepEqual([stack.featuresLabel, stack.layersLabel, stack.runtimesLabel, stack.caption], ['Features', 'Layers I run', 'Runtimes', 'Solid layers are mine.']);
        assert.deepEqual(stack.features, ['Home', 'Cart']);
        assert.equal(stack.featuresOrder, 3);
        assert.deepEqual(stack.layers, [
            { key: 'acme-release', href: '#acme-release', name: 'Release train', proof: 'Every release', work: 'Ran', order: 2 },
            { key: 'acme-build', href: '#acme-build', name: 'Build', proof: 'Every build script', work: 'Built', order: 1 },
        ]);
        assert.equal(stack.baseOrder, 0);
        assert.deepEqual(stack.runtimes, ['Android', 'iOS']);
    });

    it('colours a role in its employer’s family: the role tile in the fill, primary figures in the deep shade, supporting figures on the tint', () => {
        const [current, past] = home().state.roles;
        assert.equal(current?.className, 'role-block');
        assert.equal(current?.tileClassName, 'bento-tile rank-hero role-tile tone-cobalt');
        assert.equal(past?.tileClassName, 'bento-tile rank-hero role-tile tone-pink');
        assert.deepEqual(past?.figures.tiles.map(tile => tile.className), [
            'bento-tile stat role-figure tone-pink-deep',
            'bento-tile stat role-figure tone-pink-tint',
            'bento-tile stat role-figure tone-pink-tint compact',
        ]);
    });

    it('describes a current role: its dates, its share of the codebase as a fraction, technologies and links', () => {
        const [current] = home().state.roles;
        assert.equal(current?.id, 'acme');
        assert.deepEqual(current?.start, { iso: '2024-04', label: 'Apr 2024' });
        assert.deepEqual(current?.end, { iso: undefined, label: 'present' });
        assert.deepEqual(current?.codebase, { owned: '13', total: '14', label: '13 of 14', caption: 'modules of the app' });
        assert.deepEqual(current?.stack, ['Android', 'iOS']);
        assert.deepEqual(current?.links, [{ label: 'Acme on Google Play', href: 'https://play.google.com/store/apps/details?id=com.acme' }]);
        assert.deepEqual([current?.dateSeparator, current?.stackLabel], [' to ', 'Built with']);
    });

    it('gives a group that leads with a figure its own tile in the row, with the group’s anchor, title and other points, every figure in the row at one size', () => {
        const [current] = home().state.roles;
        assert.deepEqual(current?.figures, {
            className: 'role-figures count-2',
            tiles: [
                {
                    key: 'acme-build', id: 'acme-build', className: 'bento-tile stat role-figure tone-cobalt-deep', label: 'Build',
                    figures: [{ value: '1,679', text: 'files split into libraries.', fit: 2.08 }], points: ['Wrote every build script.'],
                },
                {
                    key: 'acme-release', id: 'acme-release', className: 'bento-tile stat role-figure tone-cobalt-deep', label: 'Release',
                    figures: [{ value: '418', text: 'pull requests reviewed.', fit: 2.08 }], points: ['Ran every release.'],
                },
            ],
        });
    });

    it('puts a group without a figure in the role tile, linked by its anchor', () => {
        const [current] = home().state.roles;
        assert.deepEqual(current?.groups, [{ id: 'acme-ios', titleId: 'acme-ios-title', title: 'iOS', points: ['Rewrote how the app starts.'] }]);
        assert.deepEqual(current?.notes, []);
    });

    it('follows a past role’s primary figures with its supporting figures, one tile each, at the row’s one size, and a set of labelled figures in one compact tile', () => {
        const past = home().state.roles[1];
        assert.deepEqual(past?.start, { iso: '2020', label: '2020' });
        assert.deepEqual(past?.end, { iso: '2022', label: '2022' });
        assert.deepEqual(past?.codebase, { owned: '14', total: '14', label: '14 of 14', caption: 'modules, split out by me' });
        assert.equal(past?.figures.className, 'role-figures count-3');
        assert.deepEqual(past?.figures.tiles.map(tile => [tile.key, tile.id, tile.label, tile.figures, tile.points]), [
            ['globex-figure-0', undefined, undefined, [{ value: '50,000', text: 'users in one month.', fit: 2.99 }], []],
            ['globex-set-0-0', undefined, undefined, [{ value: '12', text: 'languages in the chat.', fit: 2.99 }], []],
            ['globex-set-1', undefined, 'The rewards programme', [{ value: '3', text: 'Gradle modules', fit: 0.57 }, { value: '6', text: 'screens', fit: 0.57 }], []],
        ]);
        assert.deepEqual(past?.groups, []);
        assert.deepEqual(past?.notes, ['Migrated the app to Kotlin.', 'Built the chat.']);
        assert.equal(past?.links, undefined);
    });

    it('gives a set’s label to the first of its figures, and keeps a lone labelled figure in a tile of its own', () => {
        const labelled = PortfolioFixture.flatRole({
            figures: [],
            supporting: [
                { label: 'Feed media', figures: [{ value: '200', text: 'posts ahead are prefetched.' }, { value: '4', text: 'feeds share the cache.' }] },
                { label: 'Rewards', figures: [{ value: '11', text: 'REST endpoints' }] },
            ],
        });
        const tiles = home({ experience: [PortfolioFixture.groupedRole(), labelled] }).state.roles[1]?.figures.tiles ?? [];
        assert.deepEqual(tiles.map(tile => [tile.key, tile.label, tile.className.endsWith('compact')]), [
            ['globex-set-0-0', 'Feed media', false],
            ['globex-set-0-1', undefined, false],
            ['globex-set-1-0', 'Rewards', false],
        ]);
    });

    it('lists apps on neutral tiles with their icon and screenshots at the published size', () => {
        const state = home().state;
        assert.deepEqual(state.apps, [{
            id: 'gadget',
            className: 'bento-tile app-tile has-screens one-screen',
            name: 'Gadget',
            icon: '/assets/images/gadget.png',
            iconSize: 256,
            builtWith: 'Kotlin and Compose',
            description: 'An app.',
            links: [{ label: 'Website', href: '/gadget/' }],
            screens: [{ image: '/assets/images/gadget-home.webp', description: 'Gadget’s home screen', width: 405, height: 720 }],
        }]);
        const plain = home({ apps: [PortfolioFixture.app({ icon: undefined, screens: [] })] }).state.apps[0];
        assert.deepEqual([plain?.className, plain?.icon, plain?.screens], ['bento-tile app-tile', undefined, []]);
        const screens = ['home', 'list', 'detail'].map(name => ({ image: `/assets/images/gadget-${name}.webp`, description: `Gadget’s ${name} screen` }));
        assert.equal(home({ apps: [PortfolioFixture.app({ screens })] }).state.apps[0]?.className, 'bento-tile app-tile has-screens');
    });

    it('lists the libraries in sky tiles, then everything else on GitHub, shown by its address', () => {
        const state = home().state;
        assert.deepEqual(state.experiments, [{
            name: 'Widget',
            className: 'bento-tile experiment tone-sky-deep',
            description: 'A library.',
            links: [{ label: 'Source', href: 'https://github.com/ada/widget' }],
        }]);
        assert.deepEqual(state.projects.github, { title: 'Everything else', link: { label: 'github.com/ada', href: 'https://github.com/ada' } });
        const many = home({ experiments: ['A', 'B', 'C', 'D', 'E', 'F'].map(name => PortfolioFixture.experiment({ name })) }).state.experiments;
        assert.deepEqual(many.map(item => item.className.split(' ').at(-1)), ['tone-sky-deep', 'tone-sky', 'tone-sky-tint', 'tone-sky', 'tone-sky-deep', 'tone-sky-deep']);
    });

    it('lists the newest writing first in sky tiles, the newest larger and with its sections linking into it', () => {
        const [newer, older] = home().state.articles;
        assert.deepEqual(newer, {
            slug: 'newer',
            className: 'bento-tile article-tile newest rank-hero tone-sky-deep',
            href: '/blog/newer/',
            topic: 'Kotlin',
            title: 'Newer',
            summary: 'A summary of the sample.',
            date: { iso: '2026-09-09', label: '9 Sep 2026' },
            readingTime: '5 min read',
            sections: [{ label: 'The first section', href: '/blog/newer/#first' }],
        });
        assert.equal(older?.className, 'bento-tile article-tile tone-sky-tint');
        assert.deepEqual(older?.date, { iso: '2026-07-20', label: 'July 2026' });
        assert.deepEqual(older?.sections, []);
    });

    it('lists the skills in order', () => {
        assert.deepEqual(home().state.skills, [{ area: 'Languages', detail: 'Kotlin and Swift' }]);
    });

    it('stops the build when the portfolio content is inconsistent', () => {
        assert.throws(() => home({ platformStack: PortfolioFixture.platformStack({ layers: [{ id: 'nowhere', name: 'Build', proof: 'x', work: 'built' }] }) }), /nowhere/);
    });
});
