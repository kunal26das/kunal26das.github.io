import type { SiteFooterState } from '../viewmodel/state/SiteFooterState.ts';

/** The portfolio footer. Games are linked here and from the game collection, outside the main navigation. */
export function SiteFooter({ state }: { readonly state: SiteFooterState }) {
    return (
        <footer className="site-footer shell">
            <p>{state.copyright}</p>
            <nav className="footer-links" aria-label="Footer">
                {state.links.map(link => (
                    <a key={link.href} href={link.href} aria-current={link.current}>{link.label}</a>
                ))}
            </nav>
        </footer>
    );
}
