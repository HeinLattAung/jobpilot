import type { JobStatus } from '@jobpilot/shared';
import { cn } from '@/lib/utils';

/** How much of the dial is filled, from saved to offer. */
const PROGRESS: Record<Exclude<JobStatus, 'REJECTED'>, number> = {
  SAVED: 0,
  APPLIED: 1 / 3,
  INTERVIEW: 2 / 3,
  OFFER: 1,
};

const PIE = 2 * Math.PI * 2.5;

/** A small dial that fills up as a job gets closer to an offer. Always shown next to a label. */
export function StatusIcon({ status, className }: { status: JobStatus; className?: string }) {
  const rejected = status === 'REJECTED';
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={cn(
        'size-4 shrink-0',
        rejected || status === 'SAVED' ? 'text-muted-foreground' : 'text-primary',
        className,
      )}
      aria-hidden
    >
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      {rejected ? (
        <path d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5" stroke="currentColor" strokeWidth="1.5" />
      ) : (
        <circle
          cx="8"
          cy="8"
          r="2.5"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray={`${PROGRESS[status] * PIE} ${PIE}`}
          transform="rotate(-90 8 8)"
        />
      )}
    </svg>
  );
}
