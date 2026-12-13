import type { JobCard as Job } from '@jobpilot/shared';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { followUpDays, shortAge } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ScoreBadge } from './ScoreBadge';

/** Stable hue per company, so a company keeps its colour everywhere. */
function companyHue(company: string): number {
  let hash = 0;
  for (const char of company) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

/** The face of a card; SortableJobCard adds the link and dragging. */
export function JobCard({ job, dragging = false }: { job: Job; dragging?: boolean }) {
  const followUp = followUpDays(job);
  const followUpText = `No update for ${followUp} days — follow up?`;
  return (
    <article
      className={cn(
        'bg-card grid grid-cols-[minmax(0,1fr)] gap-2 rounded-xl border p-3 text-sm',
        dragging ? 'rotate-1 cursor-grabbing shadow-xl' : 'shadow-sm',
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white"
          style={{ backgroundColor: `hsl(${companyHue(job.company)} 45% 38%)` }}
          aria-hidden
        >
          {job.company.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 leading-snug font-semibold break-words">{job.title}</h3>
          <p className="text-muted-foreground truncate">{job.company}</p>
        </div>
        {followUp !== null && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role="img"
                aria-label={followUpText}
                className="bg-warning m-1 size-2.5 shrink-0 rounded-full"
              />
            </TooltipTrigger>
            <TooltipContent>{followUpText}</TooltipContent>
          </Tooltip>
        )}
      </div>
      {job.location && <p className="text-muted-foreground truncate">{job.location}</p>}
      <div className="flex items-center justify-between">
        <ScoreBadge analysis={job.analysis} />
        <time
          dateTime={job.appliedAt ?? job.createdAt}
          className="text-muted-foreground text-xs"
          aria-label={`${job.appliedAt ? 'Applied' : 'Added'} ${shortAge(job.appliedAt ?? job.createdAt)}`}
        >
          {shortAge(job.appliedAt ?? job.createdAt)}
        </time>
      </div>
    </article>
  );
}
