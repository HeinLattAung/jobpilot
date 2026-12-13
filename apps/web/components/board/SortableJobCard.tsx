'use client';

import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { JobCard as Job } from '@jobpilot/shared';
import { cn } from '@/lib/utils';
import { JobCard } from './JobCard';

/** Click or Enter opens the job; dragging, or Space and the arrow keys, moves it. */
export function SortableJobCard({ job }: { job: Job }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: job.id,
    attributes: { role: 'link', roleDescription: 'job card' },
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && 'opacity-40')}
    >
      <Link
        href={`/jobs/${job.id}`}
        draggable={false}
        {...attributes}
        {...listeners}
        className="focus-visible:ring-ring block cursor-grab touch-manipulation rounded-[1.25rem] outline-none select-none [-webkit-touch-callout:none] focus-visible:ring-2"
      >
        <JobCard job={job} />
      </Link>
    </li>
  );
}
