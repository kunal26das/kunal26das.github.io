import type { LinkState } from '../viewmodel/state/LinkState.ts';

/** A row of related links, such as a project's website, store listing and source. */
export function LinkRow({ links, className = 'link-row' }: { readonly links: readonly LinkState[]; readonly className?: string }) {
    return (
        <p className={className}>
            {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
        </p>
    );
}
