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
    moduleGrids: PresentationFixture.moduleGrids(),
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
        assert.deepEqual([state.experience.title, state.experience.intro, state.experience.legend], ['Experience', 'Roles.', 'Solid: mine.']);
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

    it('colours every tile of a role in its employer’s family: the fill, the deep shade and the tint', () => {
        const [current, past] = home().state.roles;
        assert.deepEqual(current?.tiles, {
            role: 'bento-tile rank-hero role-tile tone-cobalt',
            figure: 'bento-tile stat role-figure tone-cobalt-deep',
            more: 'bento-tile role-more tone-cobalt-tint',
        });
        assert.deepEqual(past?.tiles, {
            role: 'bento-tile rank-hero role-tile tone-pink',
            figure: 'bento-tile stat role-figure tone-pink-deep',
            more: 'bento-tile role-more tone-pink-tint',
        });
    });

    it('lays out each role by its number of figure tiles, mirroring every other role', () => {
        const [current, past] = home().state.roles;
        assert.equal(current?.className, 'bento role-block figures-2');
        assert.equal(past?.className, 'bento role-block figures-1 flip');
    });

    it('describes a current role: its dates, module grid, technologies and links', () => {
        const [current] = home().state.roles;
        assert.equal(current?.id, 'acme');
        assert.deepEqual(current?.start, { iso: '2024-04', label: 'Apr 2024' });
        assert.deepEqual(current?.end, { iso: undefined, label: 'present' });
        assert.equal(current?.modules.caption, '13 of the app’s 14 modules');
        assert.equal(current?.modules.grid.viewBox, '-0.5 -0.5 152 9');
        assert.deepEqual(current?.modules.grid.cells.filter(cell => cell.className === 'mine').length, 13);
        assert.deepEqual(current?.stack, ['Android', 'iOS']);
        assert.deepEqual(current?.links, [{ label: 'Acme on Google Play', href: 'https://play.google.com/store/apps/details?id=com.acme' }]);
        assert.deepEqual([current?.dateSeparator, current?.stackLabel], [' to ', 'Built with']);
    });

    it('gives a group that leads with a figure its own tile, with the group’s anchor, title and other points, every figure in the row at one size', () => {
        const [current] = home().state.roles;
        assert.deepEqual(current?.figures, [
            { key: 'acme-build', id: 'acme-build', label: 'Build', figure: { value: '1,679', text: 'files split into libraries.', fit: 2.08 }, points: ['Wrote every build script.'] },
            { key: 'acme-release', id: 'acme-release', label: 'Release', figure: { value: '418', text: 'pull requests reviewed.', fit: 2.08 }, points: ['Ran every release.'] },
        ]);
    });

    it('puts a group without a figure in the list tile, linked by its anchor', () => {
        const [current] = home().state.roles;
        assert.deepEqual(current?.more, {
            sets: [],
            groups: [{ id: 'acme-ios', titleId: 'acme-ios-title', title: 'iOS', points: ['Rewrote how the app starts.'] }],
        });
        assert.deepEqual(current?.notes, []);
    });

    it('describes a past role: its primary figures, its supporting figures in sets, and its points in the role tile', () => {
        const past = home().state.roles[1];
        assert.deepEqual(past?.start, { iso: '2020', label: '2020' });
        assert.deepEqual(past?.end, { iso: '2022', label: '2022' });
        assert.deepEqual(past?.figures, [{ key: 'globex-figure-0', id: undefined, label: undefined, figure: { value: '50,000', text: 'users in one month.', fit: 2.99 }, points: [] }]);
        assert.deepEqual(past?.more?.sets, [
            { key: 'globex-set-0', className: 'stat-list', label: undefined, figures: [{ value: '12', text: 'languages in the chat.', fit: 0.82 }] },
            {
                key: 'globex-set-1',
                className: 'stat-list compact',
                label: 'The rewards programme',
                figures: [{ value: '3', text: 'Gradle modules', fit: 0.57 }, { value: '6', text: 'screens', fit: 0.57 }],
            },
        ]);
        assert.deepEqual(past?.more?.groups, []);
        assert.deepEqual(past?.notes, ['Migrated the app to Kotlin.', 'Built the chat.']);
        assert.equal(past?.links, undefined);
    });

    it('leaves out the list tile of a role with no supporting figures and no group without a figure', () => {
        const lean = PortfolioFixture.flatRole({ supporting: [], points: ['Built the chat.'] });
        const bare = home({ experience: [PortfolioFixture.groupedRole({ groups: [{ id: 'acme-build', title: 'Build', figure: { value: '418', text: 'pull requests.' } }, { id: 'acme-release', title: 'Release', figure: { value: '7', text: 'releases a week.' } }] }), lean] });
        assert.equal(bare.state.roles[0]?.more, undefined);
        assert.equal(bare.state.roles[1]?.more, undefined);
        assert.deepEqual(bare.state.roles[1]?.notes, ['Built the chat.']);
    });

    it('draws the legend as two modules, one of them solid', () => {
        const legend = home().state.experience.legendGrid;
        assert.equal(legend.cells.length, 2);
        assert.deepEqual(legend.cells.map(cell => cell.className), ['mine', undefined]);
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
