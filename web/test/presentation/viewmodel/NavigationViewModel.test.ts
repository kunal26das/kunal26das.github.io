import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FixedSectionVisibilitySource } from '../../../src/adapters/memory/FixedSectionVisibilitySource.ts';
import { NavigationViewModel } from '../../../src/presentation/viewmodel/NavigationViewModel.ts';
import { ControllableSectionVisibilitySource } from '../../fixture/ControllableSectionVisibilitySource.ts';
import { PresentationFixture } from '../../fixture/PresentationFixture.ts';

const header = { brand: PresentationFixture.brand(), routes: PresentationFixture.routes() };

const marks = (viewModel: NavigationViewModel): Record<string, string | undefined> =>
    Object.fromEntries(viewModel.state.links.map(link => [link.key, link.current]));

describe('NavigationViewModel', () => {
    it('links to the homepage sections in page on the homepage', () => {
        const viewModel = new NavigationViewModel('home', new FixedSectionVisibilitySource(), header);
        assert.deepEqual(viewModel.state.links.map(link => [link.label, link.href]), [
            ['Experience', '#experience'],
            ['Projects', '#projects'],
            ['Writing', '/blog/'],
            ['About', '#about'],
        ]);
        assert.equal(viewModel.state.contactHref, '#contact');
    });

    it('links to the homepage sections from every other page', () => {
        const viewModel = new NavigationViewModel('writing', new FixedSectionVisibilitySource(), header);
        assert.deepEqual(viewModel.state.menuLinks.map(link => link.href), ['/#experience', '/#projects', '/blog/', '/#about']);
        assert.equal(viewModel.state.contactHref, '/#contact');
    });

    it('marks the current page in both navigations, and nothing on pages it does not name', () => {
        const writing = new NavigationViewModel('writing', new FixedSectionVisibilitySource(), header);
        assert.deepEqual(marks(writing), { experience: undefined, projects: undefined, writing: 'page', about: undefined });
        assert.deepEqual(writing.state.menuLinks.map(link => link.current), [undefined, undefined, 'page', undefined]);
        for (const page of ['privacy', null]) {
            const other = new NavigationViewModel(page, new FixedSectionVisibilitySource(), header);
            assert.deepEqual(Object.values(marks(other)), [undefined, undefined, undefined, undefined]);
        }
    });

    it('shows the brand, linking home, and offers the résumé from every page', () => {
        for (const page of ['home', 'writing', null]) {
            const state = new NavigationViewModel(page, new FixedSectionVisibilitySource(), header).state;
            assert.deepEqual(state.brand, { name: 'Ada Example', mark: 'AE', href: '/' });
            assert.equal(state.resumeHref, '/resume/');
        }
    });

    it('starts with no section marked, as the build renders it', () => {
        const sections = new ControllableSectionVisibilitySource();
        const viewModel = new NavigationViewModel('home', sections, header);
        assert.deepEqual(Object.values(marks(viewModel)), [undefined, undefined, undefined, undefined]);
        assert.equal(sections.observed.length, 0, 'nothing is observed before start');
    });

    it('marks the first visible section on the homepage, in page order', () => {
        const sections = new ControllableSectionVisibilitySource();
        const viewModel = new NavigationViewModel('home', sections, header);
        viewModel.start();
        assert.deepEqual(sections.observed, [['experience', 'projects', 'about']]);
        sections.show('projects');
        assert.equal(marks(viewModel)['projects'], 'location');
        sections.show('about', 'projects');
        assert.deepEqual(marks(viewModel), { experience: undefined, projects: 'location', writing: undefined, about: undefined });
        sections.show();
        assert.deepEqual(Object.values(marks(viewModel)), [undefined, undefined, undefined, undefined]);
    });

    it('never marks a section in the small-screen menu', () => {
        const sections = new ControllableSectionVisibilitySource();
        const viewModel = new NavigationViewModel('home', sections, header);
        viewModel.start();
        sections.show('experience');
        assert.deepEqual(viewModel.state.menuLinks.map(link => link.current), [undefined, undefined, undefined, undefined]);
    });

    it('does not notify when the marked section stays the same', () => {
        const sections = new ControllableSectionVisibilitySource();
        const viewModel = new NavigationViewModel('home', sections, header);
        viewModel.start();
        let changes = 0;
        viewModel.subscribe(() => changes++);
        sections.show('experience');
        sections.show('experience', 'about');
        assert.equal(changes, 1);
    });

    it('tracks sections only on the homepage, and stops when disposed', () => {
        const elsewhere = new ControllableSectionVisibilitySource();
        new NavigationViewModel('writing', elsewhere, header).start();
        assert.equal(elsewhere.observed.length, 0);
        const sections = new ControllableSectionVisibilitySource();
        const viewModel = new NavigationViewModel('home', sections, header);
        viewModel.start();
        viewModel.dispose();
        assert.equal(sections.stopped, 1);
    });

});
