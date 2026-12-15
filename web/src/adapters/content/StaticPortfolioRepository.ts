import { AchievementGroup } from '../../domain/model/AchievementGroup.ts';
import { CalendarDate } from '../../domain/model/CalendarDate.ts';
import { ColourFamily } from '../../domain/model/ColourFamily.ts';
import { FigureSet } from '../../domain/model/FigureSet.ts';
import { KeyFigure } from '../../domain/model/KeyFigure.ts';
import { Link } from '../../domain/model/Link.ts';
import { ModuleFootprint } from '../../domain/model/ModuleFootprint.ts';
import { Period } from '../../domain/model/Period.ts';
import { PlatformLayer } from '../../domain/model/PlatformLayer.ts';
import { PlatformStack } from '../../domain/model/PlatformStack.ts';
import { Profile } from '../../domain/model/Profile.ts';
import { Project } from '../../domain/model/Project.ts';
import { Role } from '../../domain/model/Role.ts';
import { Screenshot } from '../../domain/model/Screenshot.ts';
import { Skill } from '../../domain/model/Skill.ts';
import { TimeZone } from '../../domain/model/TimeZone.ts';
import type { PortfolioRepository } from '../../domain/repository/PortfolioRepository.ts';
import type { FigureRecord } from './schema/FigureRecord.ts';
import type { LinkRecord } from './schema/LinkRecord.ts';
import type { PlatformStackRecord } from './schema/PlatformStackRecord.ts';
import type { ProfileRecord } from './schema/ProfileRecord.ts';
import type { ProjectRecord } from './schema/ProjectRecord.ts';
import type { RoleRecord } from './schema/RoleRecord.ts';
import type { SkillRecord } from './schema/SkillRecord.ts';

/**
 * Serves the portfolio from the content records built into the site. Every record is mapped to
 * its entity when the repository is created, so a record that breaks an invariant stops the build
 * with an error naming the record.
 */
export class StaticPortfolioRepository implements PortfolioRepository {
    private readonly content: {
        readonly profile: Profile;
        readonly roles: readonly Role[];
        readonly platformStack: PlatformStack;
        readonly apps: readonly Project[];
        readonly experiments: readonly Project[];
        readonly skills: readonly Skill[];
    };

    constructor(records: {
        readonly profile: ProfileRecord;
        readonly experience: readonly RoleRecord[];
        readonly platformStack: PlatformStackRecord;
        readonly apps: readonly ProjectRecord[];
        readonly experiments: readonly ProjectRecord[];
        readonly skills: readonly SkillRecord[];
    }) {
        this.content = Object.freeze({
            profile: this.mapped('Profile record', () => this.profileOf(records.profile)),
            roles: Object.freeze(records.experience.map((record, index) =>
                this.mapped(`Experience record ${index + 1} ("${record.id}")`, () => this.role(record)))),
            platformStack: this.mapped('Platform stack record', () => this.platformStackOf(records.platformStack)),
            apps: Object.freeze(records.apps.map((record, index) =>
                this.mapped(`App record ${index + 1} ("${record.name}")`, () => this.project(record)))),
            experiments: Object.freeze(records.experiments.map((record, index) =>
                this.mapped(`Experiment record ${index + 1} ("${record.name}")`, () => this.project(record)))),
            skills: Object.freeze(records.skills.map((record, index) =>
                this.mapped(`Skill record ${index + 1} ("${record.area}")`, () => new Skill(record.area, record.detail)))),
        });
    }

    profile(): Profile {
        return this.content.profile;
    }

    roles(): readonly Role[] {
        return this.content.roles;
    }

    platformStack(): PlatformStack {
        return this.content.platformStack;
    }

    apps(): readonly Project[] {
        return this.content.apps;
    }

    experiments(): readonly Project[] {
        return this.content.experiments;
    }

    skills(): readonly Skill[] {
        return this.content.skills;
    }

    private profileOf(record: ProfileRecord): Profile {
        const zone = record.timeZone;
        return new Profile({ ...record, timeZone: new TimeZone(zone.id, zone.name, zone.utcOffset) });
    }

    private role(record: RoleRecord): Role {
        return new Role({
            id: record.id,
            company: record.company,
            title: record.title,
            family: ColourFamily.parse(record.family, `Role "${record.id}" colour family`),
            period: new Period(CalendarDate.parse(record.start), record.end === null ? null : CalendarDate.parse(record.end)),
            place: record.place,
            context: record.context,
            modules: new ModuleFootprint(record.modules.total, record.modules.mine, record.modules.caption),
            groups: (record.groups ?? []).map(group =>
                new AchievementGroup(group.id, group.title, group.points ?? [], group.figure === undefined ? null : this.figure(group.figure))),
            points: record.points ?? [],
            figures: (record.figures ?? []).map(figure => this.figure(figure)),
            supporting: (record.supporting ?? []).map(set => new FigureSet(set.figures.map(figure => this.figure(figure)), set.label ?? null)),
            stack: record.stack,
            links: this.links(record.links ?? []),
        });
    }

    private figure(record: FigureRecord): KeyFigure {
        return new KeyFigure(record.value, record.text, record.label ?? null);
    }

    private platformStackOf(record: PlatformStackRecord): PlatformStack {
        return new PlatformStack(
            record.features,
            record.layers.map(layer => new PlatformLayer(layer.id, layer.name, layer.proof, layer.work)),
            record.runtimes,
        );
    }

    private project(record: ProjectRecord): Project {
        return new Project({
            id: record.id ?? null,
            name: record.name,
            icon: record.icon ?? null,
            builtWith: record.built ?? null,
            description: record.description,
            links: this.links(record.links),
            screens: (record.screens ?? []).map(screen => new Screenshot(screen.image, screen.description)),
        });
    }

    private links(records: readonly LinkRecord[]): readonly Link[] {
        return records.map(link => new Link(link.label, link.href));
    }

    /** Runs a mapping, prefixing any error with the record it came from. */
    private mapped<T>(source: string, map: () => T): T {
        try {
            return map();
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new RangeError(`${source}: ${reason}`, { cause: error });
        }
    }
}
