import type { CSSProperties } from 'react';
import type { RoleState } from '../viewmodel/state/RoleState.ts';
import { FigureSetList } from './FigureSetList.tsx';
import { LinkRow } from './LinkRow.tsx';
import { ModuleGrid } from './ModuleGrid.tsx';
import { PointList } from './PointList.tsx';

/**
 * One role as a block of tiles in its employer's colour family, in reading order: the role tile
 * (dates, place, company, title, context, the role's points, module grid, technologies and links),
 * a tile for each primary figure, then the list tile with the supporting figures and the groups.
 */
export function RoleBlock({ role }: { readonly role: RoleState }) {
    return (
        <li className={role.className} id={role.id}>
            <div className={role.tiles.role}>
                <p className="tile-meta">
                    <span>
                        <time dateTime={role.start.iso}>{role.start.label}</time>
                        {role.dateSeparator}
                        {role.end.iso === undefined ? role.end.label : <time dateTime={role.end.iso}>{role.end.label}</time>}
                    </span>
                    <span>{role.place}</span>
                </p>
                <h3 className="role-company">{role.company}</h3>
                <p className="role-title">{role.title}</p>
                <p className="tile-text role-context">{role.context}</p>
                {role.notes.length === 0 ? null : <div className="tile-panel role-notes"><PointList points={role.notes} /></div>}
                <figure className="role-grid">
                    <ModuleGrid grid={role.modules.grid} />
                    <figcaption className="module-caption">{role.modules.caption}</figcaption>
                </figure>
                <ul className="chips" aria-label={role.stackLabel}>
                    {role.stack.map(technology => <li className="chip" key={technology}>{technology}</li>)}
                </ul>
                {role.links === undefined ? null : <LinkRow links={role.links} className="link-row role-links" />}
            </div>
            {role.figures.map(tile => (
                <div className={role.tiles.figure} id={tile.id} key={tile.key}>
                    {tile.label === undefined ? null : <h4 className="stat-label">{tile.label}</h4>}
                    <p className="num" style={{ '--fit': tile.figure.fit } as CSSProperties}>{tile.figure.value}</p>
                    <p className="stat-text">{tile.figure.text}</p>
                    <PointList points={tile.points} />
                </div>
            ))}
            {role.more === undefined ? null : (
                <div className={role.tiles.more}>
                    {role.more.sets.map(set => <FigureSetList key={set.key} set={set} />)}
                    {role.more.groups.map(group => (
                        <section className="role-group" id={group.id} key={group.id} aria-labelledby={group.titleId}>
                            <h4 className="stat-label" id={group.titleId}>{group.title}</h4>
                            <PointList points={group.points} />
                        </section>
                    ))}
                </div>
            )}
        </li>
    );
}
