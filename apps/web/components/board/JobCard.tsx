import type { JobCard as Job } from '@jobpilot/shared';
import { BellRing } from 'lucide-react';
import { CompanyMark } from '@/components/common/CompanyMark';
import { followUpDays, shortAge } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ScoreBadge } from './ScoreBadge';

/** The face of a card; SortableJobCard adds the link and dragging. */
export function JobCard({ job, dragging = false }: { job: Job; dragging?: boolean }) {
  const followUp = followUpDays(job);
  const date = job.appliedAt ?? job.createdAt;
  return (
    <article
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] gap-3 rounded-[1.25rem] border p-4 text-sm transition-colors',
        dragging
          ? 'bg-popover rotate-2 cursor-grabbing shadow-[0_24px_60px_-12px_var(--brand)]'
          : 'bg-card hover:border-primary/60 dark:bg-white/7 dark:hover:bg-white/12',
      )}
    >
      <div className="text-muted-foreground flex items-center gap-2">
        <CompanyMark company={job.company} />
        <p className="min-w-0 flex-1 truncate">{job.company}</p>
        <time
          dateTime={date}
          className="text-xs"
          aria-label={`${job.appliedAt ? 'Applied' : 'Added'} ${shortAge(date)}`}
        >
          {shortAge(date)}
        </time>
      </div>
      <h3 className="line-clamp-2 text-lg leading-snug tracking-[-0.01em] break-words">
        {job.title}
      </h3>
      <div className="grid gap-1.5">
        <ScoreBadge analysis={job.analysis} />
        {job.location && <p className="text-muted-foreground truncate text-xs">{job.location}</p>}
      </div>
      {followUp !== null && (
        <p className="bg-warning/15 flex items-center gap-2 rounded-xl px-3 py-2 text-xs whitespace-nowrap">
          <BellRing className="text-warning size-3.5 shrink-0" aria-hidden />
          Follow up ({followUp} days)
        </p>
      )}
    </article>
  );
}
