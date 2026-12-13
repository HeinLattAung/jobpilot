'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { JobCard, JobStatus } from '@jobpilot/shared';
import { StatusIcon } from '@/components/common/StatusIcon';
import { STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SortableJobCard } from './SortableJobCard';

const EMPTY_TEXT: Record<JobStatus, string> = {
  SAVED: 'Jobs you may apply for',
  APPLIED: 'Drag a job here when you apply',
  INTERVIEW: 'Interviews show up here',
  OFFER: 'Your offers land here',
  REJECTED: 'Nothing here, good',
};

interface KanbanColumnProps {
  status: JobStatus;
  jobs: JobCard[];
  /** A card is being dragged over this column. */
  active: boolean;
}

export function KanbanColumn({ status, jobs, active }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: status });
  return (
    <section
      aria-label={STATUS_LABELS[status]}
      className="flex w-[82vw] max-w-72 shrink-0 snap-center flex-col gap-2.5 md:w-auto md:max-w-none md:min-w-44 md:flex-1 md:snap-none"
    >
      <h2 className="flex items-center gap-2 px-1 text-[0.9375rem] font-medium">
        <StatusIcon status={status} />
        {STATUS_LABELS[status]}
        <span className="text-muted-foreground font-normal" aria-label={`${jobs.length} jobs`}>
          {jobs.length}
        </span>
      </h2>
      <SortableContext items={jobs.map((job) => job.id)} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={cn(
            'edge-lit bg-muted/70 dark:bg-transparent flex min-h-40 flex-1 flex-col gap-2 rounded-2xl p-2 transition-colors',
            active && 'bg-accent dark:bg-accent ring-primary/60 ring-2',
          )}
        >
          {jobs.map((job) => (
            <SortableJobCard key={job.id} job={job} />
          ))}
          {jobs.length === 0 && !active && (
            <li className="text-muted-foreground px-3 py-6 text-center text-sm">
              {EMPTY_TEXT[status]}
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  );
}
