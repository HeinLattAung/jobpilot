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
      className={cn(
        'glass flex w-[82vw] max-w-72 shrink-0 snap-center flex-col p-2 transition-shadow md:w-auto md:max-w-none md:min-w-48 md:flex-1 md:snap-none',
        active && 'ring-primary shadow-[0_0_60px_-12px_var(--brand)] ring-2',
      )}
    >
      <h2 className="flex items-center gap-2.5 px-3 pt-2.5 pb-3.5 text-lg tracking-[-0.01em]">
        <StatusIcon status={status} />
        {STATUS_LABELS[status]}
        <span className="text-muted-foreground ml-auto" aria-label={`${jobs.length} jobs`}>
          {jobs.length}
        </span>
      </h2>
      <SortableContext items={jobs.map((job) => job.id)} strategy={verticalListSortingStrategy}>
        <ul ref={setNodeRef} className="flex min-h-40 flex-1 flex-col gap-2">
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
