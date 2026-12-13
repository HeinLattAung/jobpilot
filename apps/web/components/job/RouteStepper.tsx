'use client';

import { JOB_STATUSES, type JobDetail, type JobStatus } from '@jobpilot/shared';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMoveJob } from '@/hooks/useMoveJob';
import { formatDayMonth, STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';

const ROUTE: JobStatus[] = JOB_STATUSES.filter((status) => status !== 'REJECTED');

/** The job's way to an offer. Clicking a stop moves the job there. */
export function RouteStepper({ job }: { job: JobDetail }) {
  const move = useMoveJob();
  const rejected = job.status === 'REJECTED';
  const current = ROUTE.indexOf(job.status);
  const reachedAt = (status: JobStatus) =>
    job.history.reduce<string | null>(
      (latest, { to, changedAt }) =>
        to === status && (!latest || changedAt > latest) ? changedAt : latest,
      null,
    );

  return (
    <div className="glass flex flex-wrap items-center gap-x-8 gap-y-3 p-4 md:px-6 md:py-5">
      <ol aria-label="Status" className="isolate grid min-w-0 flex-1 basis-80 grid-cols-4">
        {ROUTE.map((status, index) => {
          const active = index === current;
          const passed = index < current;
          const date = reachedAt(status);
          return (
            <li key={status} className="relative">
              {index > 0 && (
                <span
                  className={cn(
                    'absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2',
                    index <= current ? 'bg-primary' : 'bg-border',
                  )}
                  aria-hidden
                />
              )}
              <button
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => !active && move(job, { status })}
                className="group focus-visible:ring-ring relative z-10 grid w-full justify-items-center gap-1 rounded-lg text-sm outline-none focus-visible:ring-2"
              >
                <span
                  className={cn(
                    'bg-background grid size-8 place-items-center rounded-full border-2 transition-colors',
                    active && 'bg-primary text-primary-foreground border-primary',
                    passed && 'border-primary text-primary',
                    !active && !passed && 'group-hover:border-primary/60',
                  )}
                >
                  {passed && <Check className="size-4" aria-hidden />}
                  {active && <span className="size-2.5 rounded-full bg-current" aria-hidden />}
                </span>
                <span className={cn('font-medium', !active && !passed && 'text-muted-foreground')}>
                  {STATUS_LABELS[status]}
                </span>
                <span className="text-muted-foreground min-h-4 text-xs">
                  {(active || passed) && date && formatDayMonth(date)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {rejected ? (
        <p className="bg-destructive/10 flex items-center gap-2 rounded-lg px-3 py-2 text-sm">
          <X className="text-destructive size-4" aria-hidden />
          Rejected. Choose a step to reopen it.
        </p>
      ) : (
        <Button
          variant="ghost"
          className="text-muted-foreground"
          onClick={() => move(job, { status: 'REJECTED' })}
        >
          <X aria-hidden /> Mark as rejected
        </Button>
      )}
    </div>
  );
}
