import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { StaticPortfolioRepository } from '../../../src/adapters/content/StaticPortfolioRepository.ts';
import { GetProfile } from '../../../src/application/usecase/GetProfile.ts';
import { PortfolioFixture } from '../../fixture/PortfolioFixture.ts';

describe('GetProfile', () => {
    it('gives the profile of the portfolio it reads', () => {
        const portfolio = new StaticPortfolioRepository(PortfolioFixture.records());
        const profile = new GetProfile(portfolio).execute();
        assert.equal(profile, portfolio.profile());
        assert.equal(profile.name, PortfolioFixture.records().profile.name);
    });
});
