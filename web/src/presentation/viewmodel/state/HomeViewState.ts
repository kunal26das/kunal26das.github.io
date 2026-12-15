import type { DateState } from './DateState.ts';
import type { FigureState } from './FigureState.ts';
import type { IslandState } from './IslandState.ts';
import type { LinkState } from './LinkState.ts';
import type { ModuleGridState } from './ModuleGridState.ts';
import type { PlatformStackState } from './PlatformStackState.ts';
import type { RoleState } from './RoleState.ts';
import type { SiteFooterState } from './SiteFooterState.ts';

/** The homepage, ready to render: every word, figure, image and address it shows, and the classes that lay it out. */
export interface HomeViewState {
    readonly header: IslandState;
    readonly hero: {
        readonly name: string;
        /** Beside the name: the job title and city. */
        readonly role: string;
        readonly title: string;
        readonly lede: string;
        readonly resume: LinkState;
        /** "Email me", as a mailto: link. */
        readonly email: LinkState;
        /** The hero's one big figure, "#1", and the words that read on from it. */
        readonly rank: FigureState;
        /** The city tile: an island that tells the city's local time once JavaScript runs. */
        readonly city: IslandState;
    };
    /** LinkedIn and GitHub, linked as rel="me" from the hero and the contact section. */
    readonly profiles: readonly LinkState[];
    readonly stack: PlatformStackState;
    readonly experience: {
        readonly title: string;
        readonly intro: string;
        readonly legend: string;
        /** The two-module grid that explains the module grids. */
        readonly legendGrid: ModuleGridState;
        readonly more: LinkState;
    };
    readonly roles: readonly RoleState[];
    readonly projects: {
        readonly title: string;
        readonly intro: string;
        readonly appsTitle: string;
        readonly experimentsTitle: string;
        /** The last tile of the libraries: everything else, on the GitHub profile, shown by its address. */
        readonly github: { readonly title: string; readonly link: LinkState };
    };
    readonly apps: readonly {
        readonly id: string | undefined;
        /** The tile's classes: whether it shows screenshots. */
        readonly className: string;
        readonly name: string;
        /** The icon's address, or undefined for an app the page names without its icon. */
        readonly icon: string | undefined;
        readonly iconSize: number;
        readonly builtWith: string | undefined;
        readonly description: string;
        readonly links: readonly LinkState[];
        /** Screenshots with their intrinsic size, so the page keeps their space while they load. */
        readonly screens: readonly { readonly image: string; readonly description: string; readonly width: number; readonly height: number }[];
    }[];
    readonly experiments: readonly {
        readonly name: string;
        /** The tile's tone, in the sky family that libraries and experiments share. */
        readonly className: string;
        readonly description: string;
        readonly links: readonly LinkState[];
    }[];
    readonly writing: { readonly title: string; readonly intro: string; readonly outline: string; readonly all: LinkState; readonly feed: LinkState };
    /** Every article, newest first; the newest leads with a larger tile listing its sections. */
    readonly articles: readonly {
        readonly slug: string;
        /** The tile's classes: its rank and tone follow the article's place, as on the writing index. */
        readonly className: string;
        readonly href: string;
        readonly topic: string;
        readonly title: string;
        readonly summary: string;
        readonly date: DateState;
        readonly readingTime: string;
        /** The newest article's sections, each linking into it; empty for the others. */
        readonly sections: readonly LinkState[];
    }[];
    readonly about: {
        readonly title: string;
        readonly lead: string;
        readonly text: string;
        readonly educationTitle: string;
        readonly degree: string;
        readonly school: string;
        readonly skillsTitle: string;
    };
    readonly skills: readonly { readonly area: string; readonly detail: string }[];
    readonly contact: {
        readonly title: string;
        readonly intro: string;
        /** The email address as text and as a mailto: link. */
        readonly email: LinkState;
        readonly resume: LinkState;
        readonly meta: string;
    };
    readonly footer: SiteFooterState;
}
