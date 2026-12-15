import { Guard } from '../../domain/model/Guard.ts';
import type { PlatformStack } from '../../domain/model/PlatformStack.ts';
import type { Profile } from '../../domain/model/Profile.ts';
import type { Project } from '../../domain/model/Project.ts';
import type { Role } from '../../domain/model/Role.ts';
import type { Skill } from '../../domain/model/Skill.ts';

/**
 * Everything the homepage shows about Kunal's work, checked as a whole: roles, achievement groups
 * and apps have distinct ids, each employer owns a colour family no other role uses, projects and
 * skill areas have distinct names, and every platform-stack layer points at the achievement group
 * that states its figure.
 */
export class PortfolioOverview {
    readonly profile: Profile;
    readonly roles: readonly Role[];
    readonly platformStack: PlatformStack;
    readonly apps: readonly Project[];
    readonly experiments: readonly Project[];
    readonly skills: readonly Skill[];

    constructor(details: {
        readonly profile: Profile;
        readonly roles: readonly Role[];
        readonly platformStack: PlatformStack;
        readonly apps: readonly Project[];
        readonly experiments: readonly Project[];
        readonly skills: readonly Skill[];
    }) {
        this.profile = details.profile;
        this.roles = Guard.nonEmptyList(details.roles, 'Roles');
        Guard.distinct(this.roles.map(role => role.id), 'Role ids');
        Guard.distinct(this.roles.map(role => role.family.name), 'Role colour families');
        const groupIds = this.roles.flatMap(role => role.groups.map(group => group.id));
        Guard.distinct(groupIds, 'Achievement group ids');
        this.platformStack = details.platformStack;
        for (const layer of this.platformStack.layers) {
            if (!groupIds.includes(layer.evidenceId)) {
                throw new RangeError(`Platform layer "${layer.name}" points at "${layer.evidenceId}", which no role's achievement group has as its id.`);
            }
        }
        this.apps = Guard.list(details.apps, 'Apps');
        Guard.distinct(this.apps.flatMap(app => (app.id === null ? [] : [app.id])), 'App ids');
        this.experiments = Guard.list(details.experiments, 'Experiments');
        Guard.distinct([...this.apps, ...this.experiments].map(project => project.name), 'Project names');
        this.skills = Guard.list(details.skills, 'Skills');
        Guard.distinct(this.skills.map(skill => skill.area), 'Skill areas');
        Object.freeze(this);
    }
}
