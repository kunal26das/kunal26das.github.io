/**
 * The homepage's words: its title and descriptions, headings, introductions and link labels. They
 * come from a content record (composition passes it in), so the views hold no copy, and the
 * résumé provenance test checks every figure in them.
 */
export interface HomeCopy {
    /** The homepage is titled "<name> — <title>" and shared as "<name> — <socialTitle>". */
    readonly metadata: { readonly title: string; readonly socialTitle: string; readonly description: string; readonly socialDescription: string };
    readonly hero: {
        /** Beside the name: the job title and city. */
        readonly role: string;
        readonly title: string;
        readonly lede: string;
        /** The hero's one big figure and the words that read on from it. */
        readonly rank: { readonly value: string; readonly text: string };
        readonly resume: string;
        readonly email: string;
    };
    /** The labels of the LinkedIn and GitHub links, in the hero and the contact section. */
    readonly profiles: { readonly linkedIn: string; readonly github: string };
    /** The platform stack figure's heading, part labels, the names of each layer's work and caption. */
    readonly stack: {
        readonly title: string;
        readonly subtitle: string;
        readonly features: string;
        readonly layers: string;
        readonly runtimes: string;
        readonly work: { readonly built: string; readonly ran: string };
        readonly caption: string;
    };
    readonly experience: {
        readonly title: string;
        readonly intro: string;
        /** How a role's share of its codebase is read aloud between its two counts, such as " of " in "13 of 14". */
        readonly shareSeparator: string;
        /** Between a role's start and end dates, such as " to ". */
        readonly dateSeparator: string;
        /** The accessible name of a role's technologies, such as "Built with". */
        readonly stackLabel: string;
        readonly more: string;
    };
    readonly projects: { readonly title: string; readonly intro: string; readonly apps: string; readonly experiments: string; readonly more: string };
    /** The Writing section; outline names the newest article's list of sections. */
    readonly writing: { readonly title: string; readonly intro: string; readonly outline: string; readonly all: string; readonly feed: string };
    readonly about: {
        readonly title: string;
        readonly lead: string;
        readonly text: string;
        readonly educationTitle: string;
        readonly degree: string;
        readonly school: string;
        readonly skills: string;
    };
    readonly contact: { readonly title: string; readonly intro: string; readonly resume: string; readonly meta: string };
}
