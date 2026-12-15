import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GetPortfolioOverview } from '../../../src/application/usecase/GetPortfolioOverview.ts';
import { StaticPortfolioRepository } from '../../../src/adapters/content/StaticPortfolioRepository.ts';
import type { PortfolioRepository } from '../../../src/domain/repository/PortfolioRepository.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';

/** Counts how often each part of the portfolio is read. */
class CountingRepository implements PortfolioRepository {
    readonly reads: Record<string, number> = {};
    private readonly inner: StaticPortfolioRepository;

    constructor(inner: StaticPortfolioRepository) {
        this.inner = inner;
    }

    profile() { return this.read('profile', () => this.inner.profile()); }
    roles() { return this.read('roles', () => this.inner.roles()); }
    platformStack() { return this.read('platformStack', () => this.inner.platformStack()); }
    apps() { return this.read('apps', () => this.inner.apps()); }
    experiments() { return this.read('experiments', () => this.inner.experiments()); }
    skills() { return this.read('skills', () => this.inner.skills()); }

    private read<T>(part: string, value: () => T): T {
        this.reads[part] = (this.reads[part] ?? 0) + 1;
        return value();
    }
}

describe('GetPortfolioOverview', () => {
    it('gathers every part of the portfolio from the repository, once', () => {
        const repository = new CountingRepository(new StaticPortfolioRepository(PortfolioFixture.records()));
        const overview = new GetPortfolioOverview(repository).execute();
        assert.deepEqual(repository.reads, { profile: 1, roles: 1, platformStack: 1, apps: 1, experiments: 1, skills: 1 });
        assert.equal(overview.profile, repository.profile());
        assert.equal(overview.platformStack, repository.platformStack());
        assert.deepEqual(overview.roles, repository.roles());
        assert.equal(overview.roles[0], repository.roles()[0], 'the overview holds the repository’s entities');
        assert.deepEqual(overview.apps, repository.apps());
        assert.deepEqual(overview.experiments, repository.experiments());
        assert.deepEqual(overview.skills, repository.skills());
    });

    it('fails when the parts disagree, rather than render a stack layer that links nowhere', () => {
        const platformStack = PortfolioFixture.platformStack({ layers: [{ id: 'acme-hosting', name: 'Hosting', proof: '21 screens', work: 'built' }] });
        const repository = new StaticPortfolioRepository(PortfolioFixture.records({ platformStack }));
        assert.throws(() => new GetPortfolioOverview(repository).execute(), /Platform layer "Hosting" points at "acme-hosting"/);
    });
});
