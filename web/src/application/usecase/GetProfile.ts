import type { Profile } from '../../domain/model/Profile.ts';
import type { PortfolioRepository } from '../../domain/repository/PortfolioRepository.ts';

/** Who the portfolio belongs to: the name, contact details and facts every page states about Kunal. */
export class GetProfile {
    private readonly portfolio: PortfolioRepository;

    constructor(portfolio: PortfolioRepository) {
        this.portfolio = portfolio;
    }

    execute(): Profile {
        return this.portfolio.profile();
    }
}
