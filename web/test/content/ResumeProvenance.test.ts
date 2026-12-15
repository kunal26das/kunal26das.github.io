import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ThemeBootScript } from '../../src/adapters/browser/ThemeBootScript.ts';
import { StaticArticleRepository } from '../../src/adapters/content/StaticArticleRepository.ts';
import { StaticPortfolioRepository } from '../../src/adapters/content/StaticPortfolioRepository.ts';
import { apps } from '../../src/adapters/content/record/apps.ts';
import { articles } from '../../src/adapters/content/record/articles.ts';
import { experience } from '../../src/adapters/content/record/experience.ts';
import { experiments } from '../../src/adapters/content/record/experiments.ts';
import { homePage } from '../../src/adapters/content/record/homePage.ts';
import { platformStack } from '../../src/adapters/content/record/platformStack.ts';
import { profile } from '../../src/adapters/content/record/profile.ts';
import { site } from '../../src/adapters/content/record/site.ts';
import { skills } from '../../src/adapters/content/record/skills.ts';
import type { RoleRecord } from '../../src/adapters/content/schema/RoleRecord.ts';
import { GetPortfolioOverview } from '../../src/application/usecase/GetPortfolioOverview.ts';
import { GetProfile } from '../../src/application/usecase/GetProfile.ts';
import { ListArticles } from '../../src/application/usecase/ListArticles.ts';
import { ArticleSummaryFormatter } from '../../src/presentation/common/ArticleSummaryFormatter.ts';
import { DateFormatter } from '../../src/presentation/common/DateFormatter.ts';
import { FigureFit } from '../../src/presentation/common/FigureFit.ts';
import { ModuleGridLayout } from '../../src/presentation/common/ModuleGridLayout.ts';
import { PageMetadataFactory } from '../../src/presentation/common/PageMetadataFactory.ts';
import { SiteFooterFactory } from '../../src/presentation/common/SiteFooterFactory.ts';
import { SiteRoutes } from '../../src/presentation/common/SiteRoutes.ts';
import { ThemePalette } from '../../src/presentation/common/ThemePalette.ts';
import { HomeViewModel } from '../../src/presentation/viewmodel/HomeViewModel.ts';
import { SourceProgram } from '../architecture/SourceProgram.ts';
import { ArticleFixture } from '../fixture/ArticleFixture.ts';
import { FigureReader } from './FigureReader.ts';
import type { HomepageFigure } from './HomepageFigure.ts';
import { HomepageFigures } from './HomepageFigures.ts';
import { ResumeFullView } from './ResumeFullView.ts';
import { ResumeProvenance } from './ResumeProvenance.ts';

const webRoot = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const resumeSource = readFileSync(fileURLToPath(new URL('../../../projects/resume/src/resume.html', import.meta.url)), 'utf8');
/** The homepage's view, whose own text (and that of the views it is built from) must hold no figures. */
const HOMEPAGE_VIEW = 'presentation/react/HomePage.tsx';

const reader = new FigureReader();
const figures = new HomepageFigures(reader);

const expectAllFound = (provenance: ResumeProvenance, found: readonly HomepageFigure[], what: string): void => {
    assert.ok(found.length > 0, `no figures were read from ${what}`);
    const missing = provenance.missing(found);
    assert.deepEqual(missing, [], `${missing.length} figures in ${what} are not in the résumé:\n  - ${missing.join('\n  - ')}`);
};

/** The real homepage view model, built from the real records as the build's composition root builds it. */
class RenderedHomepage {
    static create(): HomeViewModel {
        const portfolio = new StaticPortfolioRepository({ profile, experience, platformStack, apps, experiments, skills });
        const getProfile = new GetProfile(portfolio);
        const routes = new SiteRoutes();
        const dates = new DateFormatter();
        return new HomeViewModel({
            overview: new GetPortfolioOverview(portfolio),
            articles: new ListArticles(new StaticArticleRepository(articles, ArticleFixture.bodies(...articles.map(article => article.slug)))),
            summaries: new ArticleSummaryFormatter(dates),
            dates,
            moduleGrids: new ModuleGridLayout(),
            fits: new FigureFit(),
            footer: new SiteFooterFactory(getProfile, 2026, routes),
            metadata: new PageMetadataFactory({ profile: getProfile, site, routes, palette: ThemePalette.SITE, themeBootScript: new ThemeBootScript().source }),
            routes,
            copy: homePage,
        });
    }
}

describe('Homepage figures come from the résumé', () => {
    const resume = ResumeFullView.read(resumeSource);
    const provenance = new ResumeProvenance(resume, reader);
    const homepage = RenderedHomepage.create();
    const rendered = [...figures.rendered(homepage.state, 'home'), ...figures.rendered(homepage.page.metadata, 'home.metadata')];
    let viewText: HomepageFigure[] = [];

    before(() => {
        // The homepage view and the views it imports, which together write the homepage's markup.
        const modules = new Map(SourceProgram.read(webRoot).modules.map(module => [module.path, module]));
        const views = [HOMEPAGE_VIEW];
        for (let index = 0; index < views.length; index++) {
            const module = modules.get(views[index] ?? '');
            assert.ok(module, `${views[index]} is missing`);
            viewText.push(...figures.copy(module.displayPath, module.texts));
            for (const reference of module.references) {
                const target = reference.specifier?.startsWith('./') && reference.specifier.endsWith('.tsx') ? `presentation/react/${reference.specifier.slice(2)}` : null;
                if (target !== null && !views.includes(target)) views.push(target);
            }
        }
        assert.ok(views.length >= 5, `only ${views.length} homepage views were read`);
    });

    it('reads the résumé’s full view: the full length, with every company, Wish and Flickerwall included', () => {
        assert.deepEqual(resume.orgs, ['flickerwall', 'licious', 'wish', 'alle', 'koo', 'powerplay']);
        assert.deepEqual(resume.hiddenOrgs, ['flickerwall', 'wish'], 'the résumé hides these two by default');
        assert.ok(resume.textOf('wish')?.includes('ContextLogic'), 'the Wish role is read');
        assert.ok(resume.textOf('flickerwall')?.includes('Samsung Tizen'), 'the Flickerwall role is read');
        assert.ok(resume.textOf('licious')?.includes('Reviewed and approved'));
    });

    it('lists every role the résumé describes, in the résumé’s order', () => {
        assert.deepEqual(experience.map(role => role.id), resume.orgs);
    });

    it('finds every experience figure, and each role’s dates, in what the résumé says about that company', () => {
        expectAllFound(provenance, figures.experience(experience), 'the experience records');
    });

    it('finds every platform-stack figure in what the résumé says about the company it draws', () => {
        const found = figures.platformStack(platformStack, experience);
        assert.ok(found.every(figure => figure.scope === 'licious'), 'every layer points to a Licious experience group');
        expectAllFound(provenance, found, 'the platform stack record');
    });

    it('finds every figure of the app and experiment records in the résumé', () => {
        expectAllFound(provenance, [...figures.projects('apps', apps), ...figures.projects('experiments', experiments)], 'the project records');
    });

    it('finds every figure of the skills and the homepage’s copy in the résumé, its title and descriptions included', () => {
        const found = [...figures.record('skills', skills), ...figures.record('homePage', homePage)];
        assert.ok(found.some(figure => figure.source.startsWith('homePage.metadata')), 'the metadata copy is read');
        expectAllFound(provenance, found, 'the skills and homepage copy records');
    });

    it('finds every figure the homepage renders, and its metadata states, in the résumé', () => {
        assert.ok(rendered.some(figure => figure.source.startsWith('home.about.text')), 'the view state is read');
        assert.ok(rendered.some(figure => figure.source.startsWith('home.metadata.description')), 'the metadata is read');
        assert.ok(rendered.some(figure => figure.source.startsWith('home.roles')), 'the roles are read');
        expectAllFound(provenance, rendered, 'what the homepage renders');
    });

    it('leaves no figure in the homepage’s views: their text holds none, so figures come only from records', () => {
        assert.deepEqual(viewText.map(figure => `"${figure.text}" in ${figure.source}`), []);
    });

    it('does not check article dates and reading times, which come from the article records, or the footer’s year', () => {
        const checked = [
            ...figures.experience(experience),
            ...figures.platformStack(platformStack, experience),
            ...figures.projects('apps', apps),
            ...figures.projects('experiments', experiments),
            ...figures.record('skills', skills),
            ...figures.record('homePage', homePage),
            ...rendered,
        ];
        assert.ok(homepage.state.articles.length > 0 && homepage.state.footer.copyright.length > 0, 'the homepage does show them');
        assert.ok(checked.every(figure => !/^(?:articles|home\.articles|home\.footer)\b/.test(figure.source)), 'neither the articles nor the footer is checked');
        assert.ok(checked.every(figure => !/\bmin(?:ute)?s?\b/.test(figure.context)), 'no reading time is checked');
    });
});

describe('HomepageFigures', () => {
    it('reads what the homepage renders, skipping addresses, geometry and machine-readable dates', () => {
        const found = figures.rendered({
            hero: { lede: 'Over six years, four codebases.' },
            roles: [{ id: 'licious2', start: { iso: '2024-04', label: 'Apr 2024' }, modules: { grid: { viewBox: '0 0 152 9', cellRadius: '1.5' }, caption: '13 of 14' } }],
            profiles: [{ label: 'GitHub', href: 'https://github.com/kunal26das' }],
        }, 'home');
        assert.deepEqual(found.map(figure => [figure.source, figure.value]), [
            ['home.hero.lede', '6'],
            ['home.hero.lede', '4'],
            ['home.roles[0].start.label', '2024'],
            ['home.roles[0].modules.caption', '13'],
            ['home.roles[0].modules.caption', '14'],
        ]);
    });

    it('never reads the city’s time zone or its offset from UTC as résumé figures: they say where Kunal is, not what he did', () => {
        const city = { hero: { city: { name: 'LocalTime', props: { city: 'Bengaluru', timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' } } } } };
        assert.deepEqual(figures.rendered(city, 'home'), []);
        assert.deepEqual(figures.record('homePage', { contact: { meta: 'Bengaluru, India. Indian Standard Time, UTC+5:30.' } }), []);
        assert.deepEqual(figures.rendered(RenderedHomepage.create().state.hero.city, 'home.hero.city'), [], 'the homepage’s own city tile states no figure');
    });

    it('never reads the articles’ dates and reading times, or the footer’s year, as résumé figures', () => {
        const found = figures.rendered({
            articles: [{ date: { iso: '2031-09-09', label: '9 Sep 2031' }, readingTime: '97 min read' }],
            footer: { copyright: '© 2031 Ada Example, Pune' },
            about: { text: 'Seven years.' },
        }, 'home');
        assert.deepEqual(found.map(figure => [figure.source, figure.value]), [['home.about.text', '7']]);
    });
});

describe('ResumeProvenance', () => {
    const html = [
        '<title>Résumé 2099</title><style>.x { width: 777px }</style>',
        '<section class="band"><div class="metric" data-org="acme"><span class="v">13<small>/</small>14</span><span class="l">Acme modules</span></div></section>',
        '<section data-t="3"><ul><li data-org="acme"><span class="k">0</span><span>Java files left at Acme — <span class="n">1,246</span> Kotlin files</span></li></ul></section>',
        '<article class="role" data-org="acme"><div class="dates">Apr 2024 &mdash; Present</div>',
        '<p>Reviewed <strong>418</strong> pull requests over two years<c data-only="short"> and 55 more</c>.</p>',
        '<p data-t="4">Dropped at every length: 66 things.</p></article>',
        '<article class="role" data-org="globex" data-off=""><div class="dates">2020 &mdash; 2022</div><p>Shipped 99 releases.</p></article>',
        '<p>At Acme, #1 contributor.<c data-org="globex"> At Globex, 77 things.</c></p>',
    ].join('\n');
    const resume = ResumeFullView.read(html);
    const provenance = new ResumeProvenance(resume, reader);
    const role = (overrides: Partial<RoleRecord> = {}): RoleRecord => ({
        id: 'acme',
        company: 'Acme',
        title: 'Engineer',
        start: '2024-04',
        end: null,
        place: 'Pune',
        context: 'A delivery app.',
        modules: { total: 14, mine: 13, caption: '13 of the app’s 14 modules' },
        points: ['Reviewed 418 pull requests over two years.', 'Left zero Java files: 1,246 Kotlin files.'],
        stack: 'Android',
        links: [{ label: 'Acme 2', href: 'https://example.com/id1052440342' }],
        ...overrides,
    });

    it('applies the full view: every company is shown, and data-only gates and tiers still leave passages out', () => {
        assert.deepEqual(resume.orgs, ['acme', 'globex']);
        assert.deepEqual(resume.hiddenOrgs, ['globex']);
        const values = reader.values(resume.text());
        for (const shown of ['13', '14', '418', '2', '0', '1246', '#1', '2024', '99', '77', '2020']) assert.ok(values.has(shown), shown);
        for (const left of ['55', '66', '2099', '777']) assert.ok(!values.has(left), left);
        assert.ok(reader.values(resume.textOf('globex') ?? '').has('99'), 'the company the résumé hides by default is read');
        assert.ok(!reader.values(resume.textOf('acme') ?? '').has('1'), 'the untagged "#1" sentence is not about Acme');
    });

    it('passes a role whose figures and dates the résumé states for that company', () => {
        assert.deepEqual(provenance.missing(figures.experience([role()])), []);
    });

    it('fails a changed figure, naming the figure and the record it appears in', () => {
        const missing = provenance.missing(figures.experience([role({ points: ['Reviewed 419 pull requests over two years.'] })]));
        assert.deepEqual(missing, [
            '"419" in experience[0] ("acme").points[0] is not in what the résumé’s full view says about acme (projects/resume/src/resume.html): “Reviewed 419 pull requests over two years.”',
        ]);
    });

    it('fails a figure the résumé states only in a gated passage, or for another company', () => {
        assert.equal(provenance.missing(figures.experience([role({ points: ['Shipped 99 releases.'] })])).length, 1);
        assert.equal(provenance.missing(figures.experience([role({ points: ['Shipped 55 more.'] })])).length, 1);
        assert.equal(provenance.missing(figures.experience([role({ modules: { total: 14, mine: 12, caption: '12 of 14' } })])).length, 2);
    });

    it('fails changed dates and a company the résumé does not describe', () => {
        assert.match(provenance.missing(figures.experience([role({ start: '2024-05' })]))[0] ?? '', /^"May 2024 – present" in experience\[0\] \("acme"\)\.start\/end is not in/);
        assert.match(provenance.missing(figures.experience([role({ end: '2025' })]))[0] ?? '', /"Apr 2024 – 2025"/);
        assert.match(provenance.missing(figures.experience([role({ id: 'initech' })]))[0] ?? '', /is about "initech", but no passage of the résumé’s full view is marked data-org="initech"/);
    });

    it('skips identifiers and addresses, and reads numbers given as numbers', () => {
        const found = figures.experience([role()]);
        assert.ok(found.every(figure => !figure.source.endsWith('.href')));
        assert.deepEqual(found.filter(figure => figure.source.includes('.modules.')).map(figure => [figure.source, figure.value]), [
            ['experience[0] ("acme").modules.total', '14'],
            ['experience[0] ("acme").modules.mine', '13'],
            ['experience[0] ("acme").modules.caption', '13'],
            ['experience[0] ("acme").modules.caption', '14'],
        ]);
        assert.ok(found.some(figure => figure.source.endsWith('.links[0].label') && figure.value === '2'));
    });
});

describe('FigureReader', () => {
    const values = (text: string): string[] => reader.read(text).map(figure => figure.value);

    it('reads counts, thousands separators, versions, percentages, ranks and years', () => {
        assert.deepEqual(values('Shipped React Native 0.72.3 → 0.86.3, React 19, a 1,679-file monolith and 50,000 users.'), ['0.72.3', '0.86.3', '19', '1679', '50000']);
        assert.deepEqual(values('100% of reports; 12.5 % of builds; the #1 contributor; 2015 to 2019; 13/14 modules.'), ['100%', '12.5%', '#1', '2015', '2019', '13', '14']);
        assert.deepEqual(values('Every release from v8.37.0 to 8.82.0, at 11pm, on 16KB pages.'), ['8.37.0', '8.82.0', '11', '16']);
        assert.deepEqual(values('Thin-spaced 50 000 and 1 246.'), ['50000', '1246']);
    });

    it('does not count clock times and time zones as figures', () => {
        assert.deepEqual(values('Indian Standard Time, UTC+5:30; calls at 10:30 or 9:15:00; 3 calls.'), ['3']);
    });

    it('reads number words as the numbers they name', () => {
        assert.deepEqual(values('Zero Java files, seven months, eight engineers, one interface, twenty-one screens.'), ['0', '7', '8', '1', '21']);
        assert.deepEqual(values('Someone keeps the ones that often matter.'), []);
    });

    it('gives different spellings of a figure the same value', () => {
        assert.deepEqual(values('five 5'), ['5', '5']);
        assert.deepEqual(values('1,246 1246'), ['1246', '1246']);
        assert.deepEqual(values('# 1 and #1'), ['#1', '#1']);
    });

    it('ignores digits inside identifiers and hashes', () => {
        assert.deepEqual(values('id1052440342 kunal26das Media3 Web3 commit 1a2b3c4d5e and 9fceb02'), []);
    });
});
