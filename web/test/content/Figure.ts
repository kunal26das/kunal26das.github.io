/** A figure as a text writes it: a count, year, percentage, rank or version, in digits or in words. */
export interface Figure {
    /** As written, such as "1,679", "100%", "#1", "0.72.3" or "seven". */
    readonly text: string;
    /**
     * What different spellings of the same figure share: "1679" for "1,679", "7" for "seven" and
     * "7", "100%" for "100 %", "#1" for "# 1" and "0.72.3" for "v0.72.3".
     */
    readonly value: string;
}
