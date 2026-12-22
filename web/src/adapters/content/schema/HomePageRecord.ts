/**
 * The homepage's words (record/homePage.ts): its title and descriptions, headings, introductions
 * and link labels. Every figure in it must come from the résumé (its full view, the roles it hides by
 * default included), which the provenance test checks; the portfolio's facts (roles, projects, skills, the platform stack) are records of their own.
 */
export interface HomePageRecord {
    /** The page is titled "<name> — <title>" and shared as "<name> — <socialTitle>". */
    readonly metadata: { readonly title: string; readonly socialTitle: string; readonly description: string; readonly socialDescription: string };
    readonly hero: {
        /** Beside the name: the job title and city, as the profile states them. */
        readonly role: string;
        readonly title: string;
        readonly lede: string;
        /** The hero's one big figure and the words that read on from it, finishing the sentence. */
        readonly rank: { readonly value: string; readonly text: string };
        readonly resume: string;
        readonly email: string;
    };
    /** Labels of the LinkedIn and GitHub links, in the hero and the contact section. */
    readonly profiles: { readonly linkedIn: string; readonly github: string };
    /**
     * The platform stack: its heading (the app, then where it stands in Kunal's work), its part
     * labels (the layers' and runtimes' are read out, not shown), what each layer's work is called,
     * and its caption.
     */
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
        /** Read aloud between the two counts of a role's share of its codebase, such as " of " in "13 of 14". */
        readonly shareSeparator: string;
        readonly dateSeparator: string;
        /** The accessible name of a role's list of technologies, such as "Built with". */
        readonly stackLabel: string;
        readonly more: string;
    };
    readonly projects: { readonly title: string; readonly intro: string; readonly apps: string; readonly experiments: string; readonly more: string };
    /** The Writing section; outline names the newest article's list of sections. */
    readonly writing: { readonly title: string; readonly intro: string; readonly outline: string; readonly all: string; readonly feed: string };
    readonly about: {
        readonly title: string;
        /** The About tile's opening sentences, set large. */
        readonly lead: string;
        readonly text: string;
        readonly educationTitle: string;
        readonly degree: string;
        /** Where and when the degree was taken. */
        readonly school: string;
        readonly skills: string;
    };
    readonly contact: { readonly title: string; readonly intro: string; readonly resume: string; readonly meta: string };
}
