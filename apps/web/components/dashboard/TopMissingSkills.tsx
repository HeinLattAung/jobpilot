import type { Stats } from '@jobpilot/shared';

export function TopMissingSkills({ skills }: { skills: Stats['topMissingSkills'] }) {
  if (skills.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Nothing yet. Missing skills appear here after your jobs are analyzed.
      </p>
    );
  }
  const max = skills[0]?.count ?? 1;
  return (
    <ol className="grid gap-3">
      {skills.map(({ skill, count }) => (
        <li key={skill} className="grid gap-1 text-sm">
          <div className="flex justify-between gap-3">
            <span className="truncate font-medium">{skill}</span>
            <span className="text-muted-foreground shrink-0">
              {count} {count === 1 ? 'job' : 'jobs'}
            </span>
          </div>
          <div className="bg-muted h-1.5 rounded-full" aria-hidden>
            <div
              className="bg-chart-1 h-full rounded-full"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
