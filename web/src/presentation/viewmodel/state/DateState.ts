/** A date ready for a <time> element: the machine-readable form and the text a reader sees. */
export interface DateState {
    /** The ISO 8601 form, for the datetime attribute. */
    readonly iso: string;
    readonly label: string;
}
