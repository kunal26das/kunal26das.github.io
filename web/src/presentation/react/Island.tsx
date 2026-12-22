/**
 * The build's wrapper around an interactive island: its pre-rendered HTML, marked with the island's
 * name and input so the browser can hydrate it. display: contents keeps the wrapper out of the
 * layout, so the sticky header and grid items behave as if it were not there.
 */
export function Island({ name, props, html }: {
    readonly name: string;
    /** The island's input as JSON, or undefined when it takes none. */
    readonly props: string | undefined;
    /** The island's markup, rendered for hydration. */
    readonly html: string;
}) {
    return (
        <div
            data-island={name}
            data-props={props}
            style={{ display: 'contents' }}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
