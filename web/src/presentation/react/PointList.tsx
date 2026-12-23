/** Achievements as a list of sentences; nothing when there are none. */
export function PointList({ points }: { readonly points: readonly string[] }) {
    if (points.length === 0) return null;
    return <ul className="role-points">{points.map(point => <li key={point}>{point}</li>)}</ul>;
}
