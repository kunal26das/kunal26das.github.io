import type { PlatformStackRecord } from '../../src/adapters/content/schema/PlatformStackRecord.ts';
import type { ProfileRecord } from '../../src/adapters/content/schema/ProfileRecord.ts';
import type { ProjectRecord } from '../../src/adapters/content/schema/ProjectRecord.ts';
import type { RoleRecord } from '../../src/adapters/content/schema/RoleRecord.ts';
import type { SkillRecord } from '../../src/adapters/content/schema/SkillRecord.ts';

/** A small, consistent set of portfolio records for tests; each test overrides only what it is about. */
export class PortfolioFixture {
    static profile(overrides: Partial<ProfileRecord> = {}): ProfileRecord {
        return {
            name: 'Ada Example',
            jobTitle: 'Platform Engineer',
            email: 'ada@example.com',
            github: 'https://github.com/ada',
            linkedIn: 'https://linkedin.com/in/ada',
            employer: 'Acme',
            almaMater: 'Example University',
            locality: 'Pune',
            countryCode: 'IN',
            timeZone: { id: 'Asia/Kolkata', name: 'Indian Standard Time', utcOffset: '+05:30' },
            expertise: ['Android', 'iOS'],
            ...overrides,
        };
    }

    static groupedRole(overrides: Partial<RoleRecord> = {}): RoleRecord {
        return {
            id: 'acme',
            company: 'Acme',
            title: 'Senior Engineer',
            family: 'cobalt',
            start: '2024-04',
            end: null,
            place: 'Pune',
            context: 'A delivery app.',
            modules: { total: 14, mine: 13, caption: 'modules of the app' },
            groups: [
                { id: 'acme-build', title: 'Build', figure: { value: '1,679', text: 'files split into libraries.' }, points: ['Wrote every build script.'] },
                { id: 'acme-release', title: 'Release', figure: { value: '418', text: 'pull requests reviewed.' }, points: ['Ran every release.'] },
                { id: 'acme-ios', title: 'iOS', points: ['Rewrote how the app starts.'] },
            ],
            stack: ['Android', 'iOS'],
            links: [{ label: 'Acme on Google Play', href: 'https://play.google.com/store/apps/details?id=com.acme' }],
            ...overrides,
        };
    }

    static flatRole(overrides: Partial<RoleRecord> = {}): RoleRecord {
        return {
            id: 'globex',
            company: 'Globex',
            title: 'Engineer',
            family: 'pink',
            start: '2020',
            end: '2022',
            place: 'Pune',
            context: 'A field app.',
            modules: { total: 14, mine: 14, caption: 'modules, split out by me' },
            figures: [{ value: '50,000', text: 'users in one month.' }],
            supporting: [
                { figures: [{ value: '12', text: 'languages in the chat.' }] },
                { label: 'The rewards programme', figures: [{ value: '3', text: 'Gradle modules' }, { value: '6', text: 'screens' }] },
            ],
            points: ['Migrated the app to Kotlin.', 'Built the chat.'],
            stack: ['Android', 'Kotlin'],
            ...overrides,
        };
    }

    static platformStack(overrides: Partial<PlatformStackRecord> = {}): PlatformStackRecord {
        return {
            features: ['Home', 'Cart'],
            layers: [
                { id: 'acme-release', name: 'Release train', proof: 'Every release', work: 'ran' },
                { id: 'acme-build', name: 'Build', proof: 'Every build script', work: 'built' },
            ],
            runtimes: ['Android', 'iOS'],
            ...overrides,
        };
    }

    static app(overrides: Partial<ProjectRecord> = {}): ProjectRecord {
        return {
            id: 'gadget',
            name: 'Gadget',
            icon: '/assets/images/gadget.png',
            built: 'Kotlin and Compose',
            description: 'An app.',
            links: [{ label: 'Website', href: '/gadget/' }],
            screens: [{ image: '/assets/images/gadget-home.webp', description: 'Gadget’s home screen' }],
            ...overrides,
        };
    }

    static experiment(overrides: Partial<ProjectRecord> = {}): ProjectRecord {
        return {
            name: 'Widget',
            description: 'A library.',
            links: [{ label: 'Source', href: 'https://github.com/ada/widget' }],
            ...overrides,
        };
    }

    static skill(overrides: Partial<SkillRecord> = {}): SkillRecord {
        return { area: 'Languages', detail: 'Kotlin and Swift', ...overrides };
    }

    /** Records for StaticPortfolioRepository. */
    static records(overrides: Record<string, unknown> = {}): {
        profile: ProfileRecord;
        experience: readonly RoleRecord[];
        platformStack: PlatformStackRecord;
        apps: readonly ProjectRecord[];
        experiments: readonly ProjectRecord[];
        skills: readonly SkillRecord[];
    } {
        return {
            profile: PortfolioFixture.profile(),
            experience: [PortfolioFixture.groupedRole(), PortfolioFixture.flatRole()],
            platformStack: PortfolioFixture.platformStack(),
            apps: [PortfolioFixture.app()],
            experiments: [PortfolioFixture.experiment()],
            skills: [PortfolioFixture.skill()],
            ...overrides,
        } as ReturnType<typeof PortfolioFixture.records>;
    }
}
