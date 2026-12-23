import { PortfolioOverview } from '../model/PortfolioOverview.ts';
import type { PortfolioRepository } from '../../domain/repository/PortfolioRepository.ts';

/** Gathers what the homepage shows about Kunal's work, checking that its parts agree. */
export class GetPortfolioOverview {
    private readonly portfolio: PortfolioRepository;

    constructor(portfolio: PortfolioRepository) {
        this.portfolio = portfolio;
    }

    execute(): PortfolioOverview {
        return new PortfolioOverview({
            profile: this.portfolio.profile(),
            roles: this.portfolio.roles(),
            platformStack: this.portfolio.platformStack(),
            apps: this.portfolio.apps(),
            experiments: this.portfolio.experiments(),
            skills: this.portfolio.skills(),
        });
    }
}
