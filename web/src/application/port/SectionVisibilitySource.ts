/** Which of a page's sections are in view. Implementations never throw. */
export interface SectionVisibilitySource {
    /**
     * Calls the listener with the ids of the given sections that are in view, each time that set
     * changes; never calls it when the browser cannot tell. Returns a function that stops observing.
     */
    observe(sectionIds: readonly string[], listener: (visibleIds: ReadonlySet<string>) => void): () => void;
}
