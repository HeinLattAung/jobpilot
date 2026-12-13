'use client';

import Link from 'next/link';
import { JOB_STATUSES } from '@jobpilot/shared';
import { BriefcaseBusiness, Plus, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { useBoardSearch } from '@/components/layout/board-search';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useJobs } from '@/hooks/useJobs';
import { filterJobs } from '@/lib/board';
import { KanbanBoard } from './KanbanBoard';

export function BoardPage() {
  const { data: jobs, error, refetch } = useJobs();
  const { query, setQuery } = useBoardSearch();

  const content = () => {
    if (!jobs) {
      return error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="flex gap-3 overflow-hidden" aria-busy aria-label="Loading">
          {JOB_STATUSES.map((status) => (
            <Skeleton key={status} className="h-80 min-w-44 flex-1 rounded-xl" />
          ))}
        </div>
      );
    }
    if (jobs.length === 0) {
      return (
        <EmptyState
          icon={BriefcaseBusiness}
          text="No jobs yet. Add one and see how well your resume fits."
          action={<AddJobButton />}
        />
      );
    }
    const visible = filterJobs(jobs, query);
    if (visible.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          text={`No company or title matches "${query.trim()}".`}
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      );
    }
    return <KanbanBoard jobs={visible} />;
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Board</h1>
        {!!jobs?.length && <AddJobButton />}
      </div>
      {content()}
    </div>
  );
}

function AddJobButton() {
  return (
    <Button asChild>
      <Link href="/jobs/new">
        <Plus aria-hidden /> Add job
      </Link>
    </Button>
  );
}
