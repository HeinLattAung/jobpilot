'use client';

import { useState } from 'react';
import Link from 'next/link';
import { JOB_STATUSES } from '@jobpilot/shared';
import { BriefcaseBusiness, ListFilter, Plus, SearchX } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { useBoardSearch } from '@/components/layout/board-search';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useJobs } from '@/hooks/useJobs';
import { filterJobs, VIEW_LABELS, type BoardView } from '@/lib/board';
import { cn } from '@/lib/utils';
import { KanbanBoard } from './KanbanBoard';

export function BoardPage() {
  const { data: jobs, error, refetch } = useJobs();
  const { query, setQuery } = useBoardSearch();
  const [view, setView] = useState<BoardView>('all');

  const content = () => {
    if (!jobs) {
      return error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="flex gap-3 overflow-hidden" aria-busy aria-label="Loading">
          {JOB_STATUSES.map((status) => (
            <Skeleton
              key={status}
              className="h-[calc(100dvh-16rem)] min-w-44 flex-1 rounded-[1.75rem]"
            />
          ))}
        </div>
      );
    }
    if (jobs.length === 0) {
      return (
        <div className="glass">
          <EmptyState
            icon={BriefcaseBusiness}
            text="No jobs yet. Add one and see how well your resume fits."
            action={<AddJobButton />}
          />
        </div>
      );
    }
    const visible = filterJobs(jobs, query, view);
    if (visible.length === 0) {
      return (
        <div className="glass">
          <EmptyState
            icon={SearchX}
            text="No job matches this filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setView('all');
                }}
              >
                Show all jobs
              </Button>
            }
          />
        </div>
      );
    }
    return <KanbanBoard jobs={visible} />;
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="Board">{!!jobs?.length && <AddJobButton />}</PageHeader>
      {!!jobs?.length && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <ListFilter
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              type="search"
              aria-label="Filter the board by company or title"
              placeholder="Filter by company or title"
              className="rounded-full pl-11"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div
            role="group"
            aria-label="Show"
            className="flex gap-1 overflow-x-auto rounded-full p-1 glass max-w-full"
          >
            {(Object.keys(VIEW_LABELS) as BoardView[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key)}
                className={cn(
                  'focus-visible:ring-ring h-9 rounded-full px-4 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset',
                  view === key
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {VIEW_LABELS[key]}
                <span className="ml-1.5 opacity-70">{filterJobs(jobs, '', key).length}</span>
              </button>
            ))}
          </div>
        </div>
      )}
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
