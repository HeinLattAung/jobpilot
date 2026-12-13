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
        'bg-card grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-xl border p-3 dark:border-transparent text-sm transition-[border-color,box-shadow]',
        dragging
          ? 'rotate-1 cursor-grabbing shadow-2xl'
          : 'hover:border-primary/60 dark:hover:border-primary/60',
      )}
    >
      <div className="flex items-center gap-2">
        <CompanyMark company={job.company} />
        <p className="text-muted-foreground min-w-0 flex-1 truncate">{job.company}</p>
      </div>
      <h3 className="line-clamp-2 text-[0.9375rem] leading-snug font-medium break-words">
        {job.title}
      </h3>
      <div className="text-muted-foreground flex items-center gap-2 text-xs">
        <ScoreBadge analysis={job.analysis} />
        <span className="min-w-0 flex-1 truncate">{job.location}</span>
        <time
          dateTime={date}
          aria-label={`${job.appliedAt ? 'Applied' : 'Added'} ${shortAge(date)}`}
        >
          {shortAge(date)}
        </time>
      </div>
      {followUp !== null && (
        <p className="bg-warning/12 flex items-center gap-1.5 rounded-md px-2 whitespace-nowrap py-1 text-xs font-medium">
          <BellRing className="text-warning size-3.5 shrink-0" aria-hidden />
          Follow up ({followUp} days)
        </p>
      )}
    </article>
  );
}
