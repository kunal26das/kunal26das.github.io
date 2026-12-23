import type { CSSProperties } from 'react';
import type { RoleState } from '../viewmodel/state/RoleState.ts';
import { LinkRow } from './LinkRow.tsx';
import { PointList } from './PointList.tsx';

/**
 * One role in its employer's colour family, in reading order: the role tile across the row (the
 * company and title beside the share of the codebase, as a fraction; the context beside the
 * points; the groups without a figure; the technologies and links), then the row of figure tiles,
 * each a figure and the words that finish its sentence.
 */
export function RoleBlock({ role }: { readonly role: RoleState }) {
    return (
        <li className={role.className} id={role.id}>
            <div className={role.tileClassName}>
                <p className="tile-meta">
                    <span>
                        <time dateTime={role.start.iso}>{role.start.label}</time>
                        {role.dateSeparator}
                        {role.end.iso === undefined ? role.end.label : <time dateTime={role.end.iso}>{role.end.label}</time>}
                    </span>
                    <span>{role.place}</span>
                </p>
                <div className="role-head">
                    <h3 className="role-company">{role.company}</h3>
                    <p className="role-title">{role.title}</p>
                </div>
                <p className="role-share">
                    <span className="num num-share" aria-hidden="true">
                        <span>{role.codebase.owned}</span>
                        <span className="num-whole">{role.codebase.total}</span>
                    </span>
                    <span className="sr-only">{role.codebase.label}</span>
                    <span className="role-share-caption">{role.codebase.caption}</span>
                </p>
                <div className="role-story">
                    <p className="tile-text role-context">{role.context}</p>
                    <PointList points={role.notes} />
                </div>
                {role.groups.length === 0 ? null : (
                    <div className="role-groups">
                        {role.groups.map(group => (
                            <section className="role-group" id={group.id} key={group.id} aria-labelledby={group.titleId}>
                                <h4 className="role-group-title" id={group.titleId}>{group.title}</h4>
                                <PointList points={group.points} />
                            </section>
                        ))}
                    </div>
                )}
                <div className="role-foot">
                    <ul className="chips" aria-label={role.stackLabel}>
                        {role.stack.map(technology => <li className="chip" key={technology}>{technology}</li>)}
                    </ul>
                    {role.links === undefined ? null : <LinkRow links={role.links} className="link-row role-links" />}
                </div>
            </div>
            <ul className={role.figures.className}>
                {role.figures.tiles.map(tile => (
                    <li className={tile.className} id={tile.id} key={tile.key}>
                        {tile.label === undefined ? null : <h4 className="stat-label">{tile.label}</h4>}
                        {tile.figures.map(figure => (
                            <div className="figure" key={figure.value}>
                                <p className="num" style={{ '--fit': figure.fit } as CSSProperties}>{figure.value}</p>
                                <p className="stat-text">{figure.text}</p>
                            </div>
                        ))}
                        <PointList points={tile.points} />
                    </li>
                ))}
            </ul>
        </li>
    );
}
