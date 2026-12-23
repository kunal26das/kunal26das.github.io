/** A link as the content records store it. */
export interface LinkRecord {
    readonly label: string;
    /** A path on this site, an in-page anchor, or a full web or mailto: address. */
    readonly href: string;
}
