import type { HomeViewState } from '../viewmodel/state/HomeViewState.ts';
import { LinkRow } from './LinkRow.tsx';

/**
 * An app on a neutral tile, so no app colour sits beside an employer's: its icon (decorative, as
 * the name follows it), name, technologies, description and links, then its screenshots, which
 * keep their space while they load and load only as they near the window.
 */
export function AppTile({ app }: { readonly app: HomeViewState['apps'][number] }) {
    return (
        <li className={app.className} id={app.id}>
            <div className="app-copy">
                <div className="app-name">
                    {app.icon === undefined ? null : (
                        <img className="app-icon" src={app.icon} width={app.iconSize} height={app.iconSize} alt="" loading="lazy" decoding="async" />
                    )}
                    <h4>{app.name}</h4>
                </div>
                <p className="app-built">{app.builtWith}</p>
                <p className="tile-text">{app.description}</p>
                <LinkRow links={app.links} />
            </div>
            {app.screens.length === 0 ? null : (
                <ul className="app-screens">
                    {app.screens.map(screen => (
                        <li key={screen.image}>
                            <img src={screen.image} width={screen.width} height={screen.height} alt={screen.description} loading="lazy" decoding="async" />
                        </li>
                    ))}
                </ul>
            )}
        </li>
    );
}
