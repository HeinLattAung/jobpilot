import { JOB_STATUSES, type JobCard } from '@jobpilot/shared';
import { StatusIcon } from '@/components/common/StatusIcon';
import { STATUS_LABELS } from '@/lib/format';

/** How many jobs are at each stage right now. */
export function StageCounts({ jobs }: { jobs: JobCard[] }) {
  return (
    <ul className="grid gap-3">
      {JOB_STATUSES.map((status) => {
        const count = jobs.filter((job) => job.status === status).length;
        return (
          <li key={status} className="flex items-center gap-3 text-sm">
            <StatusIcon status={status} />
            <span className="w-20 font-medium">{STATUS_LABELS[status]}</span>
            <span className="bg-muted h-2 flex-1 overflow-hidden rounded-full" aria-hidden>
              <span
                className={
                  status === 'REJECTED'
                    ? 'bg-muted-foreground/50 block h-full rounded-full'
                    : 'bg-chart-1 block h-full rounded-full'
                }
                style={{ width: `${(count / jobs.length) * 100}%` }}
              />
            </span>
            <span className="w-6 text-right font-semibold">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}
