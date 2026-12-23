import type { MenuBinding } from '../dom/MenuBinding.ts';
import type { NavigationViewModel } from '../viewmodel/NavigationViewModel.ts';
import type { ThemeToggleViewModel } from '../viewmodel/ThemeToggleViewModel.ts';
import { ThemeToggle } from './ThemeToggle.tsx';
import { ViewModelHook } from './ViewModelHook.ts';

/**
 * The portfolio header: the brand, the main navigation, the small-screen menu and the theme
 * toggle. The static pages repeat this markup by hand, and scripts/check.py verifies that every
 * copy of the main navigation lists the same links. The menu is a native disclosure whose closing
 * behaviour the menu binding adds, the same binding the static pages use.
 */
export function SiteHeader({ navigation, themeToggle, menu }: {
    readonly navigation: NavigationViewModel;
    readonly themeToggle: ThemeToggleViewModel;
    readonly menu: MenuBinding;
}) {
    const state = ViewModelHook.useViewModel(navigation);
    return (
        <header className="site-header">
            <div className="shell header-inner">
                <a className="brand" href={state.brand.href}>
                    <span className="brand-mark" aria-hidden="true">{state.brand.mark}</span>
                    <span className="brand-name">{state.brand.name}</span>
                </a>
                <nav className="header-nav home-nav" aria-label="Main navigation">
                    {state.links.map(link => (
                        <a key={link.key} href={link.href} aria-current={link.current}>{link.label}</a>
                    ))}
                    <a className="nav-cta" href={state.resumeHref}>Résumé</a>
                </nav>
                <details className="home-menu" ref={menu.attach}>
                    <summary>Menu</summary>
                    <nav aria-label="Mobile navigation">
                        {state.menuLinks.map(link => (
                            <a key={link.key} href={link.href} aria-current={link.current}>{link.label}</a>
                        ))}
                        <a href={state.contactHref}>Contact</a>
                        <a href={state.resumeHref}>Résumé</a>
                    </nav>
                </details>
                <ThemeToggle viewModel={themeToggle} />
            </div>
        </header>
    );
}
