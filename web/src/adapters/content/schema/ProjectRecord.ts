import type { LinkRecord } from './LinkRecord.ts';

/**
 * An app (record/apps.ts, with id, icon, technologies and screenshots) or a library or experiment
 * (record/experiments.ts).
 */
export interface ProjectRecord {
    readonly id?: string;
    readonly name: string;
    /** Root-relative path of the app icon. */
    readonly icon?: string;
    /** The technologies the app is built with. */
    readonly built?: string;
    readonly description: string;
    readonly links: readonly LinkRecord[];
    /** Screens of the app, in the order shown: each image's root-relative path and what it shows. */
    readonly screens?: readonly { readonly image: string; readonly description: string }[];
}
