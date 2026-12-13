'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { JobCard, JobStatus } from '@jobpilot/shared';
import { STATUS_LABELS } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SortableJobCard } from './SortableJobCard';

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
      className="flex w-[82vw] max-w-72 shrink-0 snap-center flex-col gap-2 md:w-auto md:max-w-none md:min-w-44 md:flex-1 md:snap-none"
    >
      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold">
        {STATUS_LABELS[status]}
        <span className="text-muted-foreground font-normal" aria-label={`${jobs.length} jobs`}>
          {jobs.length}
        </span>
      </h2>
      <SortableContext items={jobs.map((job) => job.id)} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={cn(
            'bg-muted/60 flex min-h-40 flex-1 flex-col gap-2 rounded-xl p-2',
            active && 'ring-primary/50 ring-2',
          )}
        >
          {jobs.map((job) => (
            <SortableJobCard key={job.id} job={job} />
          ))}
        </ul>
      </SortableContext>
    </section>
  );
}
