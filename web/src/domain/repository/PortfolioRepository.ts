import type { PlatformStack } from '../model/PlatformStack.ts';
import type { Profile } from '../model/Profile.ts';
import type { Project } from '../model/Project.ts';
import type { Role } from '../model/Role.ts';
import type { Skill } from '../model/Skill.ts';

/** The portfolio's content: who Kunal is, where he has worked and what he has built. Lists keep their editorial order. */
export interface PortfolioRepository {
    profile(): Profile;
    /** Roles in the order the résumé's default view lists them, most recent first. */
    roles(): readonly Role[];
    /** The current app drawn as a platform stack. */
    platformStack(): PlatformStack;
    /** Apps on Google Play. */
    apps(): readonly Project[];
    /** Libraries and experiments. */
    experiments(): readonly Project[];
    skills(): readonly Skill[];
}
