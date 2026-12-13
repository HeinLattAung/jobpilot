'use client';

import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useTasks } from '@/hooks/useTasks';
import { TaskForm } from './TaskForm';
import { TaskItem } from './TaskItem';

/** The to-dos and interviews of one job. */
export function PlanTab({ jobId }: { jobId: string }) {
  const { data, error, refetch } = useTasks();
  if (!data) {
    return error ? (
      <ErrorState error={error} onRetry={() => void refetch()} />
    ) : (
      <Skeleton className="h-40" />
    );
  }
  const tasks = data.filter((task) => task.job.id === jobId);
  const open = tasks.filter((task) => !task.done);
  const done = tasks.filter((task) => task.done);
  return (
    <div className="grid gap-6">
      {open.length > 0 ? (
        <ul className="-my-3 divide-y">
          {open.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          {done.length > 0
            ? 'Everything is done.'
            : 'Plan your next steps for this job. They also show up in your calendar.'}
        </p>
      )}
      <div className="border-t pt-6">
        <TaskForm jobId={jobId} />
      </div>
      {done.length > 0 && (
        <details>
          <summary className="text-muted-foreground hover:text-foreground w-fit cursor-pointer">
            Done ({done.length})
          </summary>
          <ul className="mt-1 divide-y">
            {done.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
