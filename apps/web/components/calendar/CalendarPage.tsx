'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { TaskView } from '@jobpilot/shared';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { Panel } from '@/components/common/Panel';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskItem } from '@/components/tasks/TaskItem';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useJobs } from '@/hooks/useJobs';
import { useTasks } from '@/hooks/useTasks';
import { formatDay, isUpcomingInterview, taskDay } from '@/lib/tasks';
import { ConnectCalendar } from './ConnectCalendar';
import { MonthGrid } from './MonthGrid';

export function CalendarPage() {
  const tasks = useTasks();
  const jobs = useJobs();
  const error = tasks.error ?? jobs.error;

  const content = () => {
    if (jobs.data?.length === 0) {
      return (
        <div className="glass">
          <EmptyState
            icon={CalendarDays}
            text="Add a job first. Then you can plan its interviews and to-dos here."
            action={
              <Button asChild>
                <Link href="/jobs/new">Add job</Link>
              </Button>
            }
          />
        </div>
      );
    }
    if (tasks.data && jobs.data) return <Calendar tasks={tasks.data} />;
    if (error) {
      return (
        <ErrorState
          error={error}
          onRetry={() => {
            void tasks.refetch();
            void jobs.refetch();
          }}
        />
      );
    }
    return <Skeleton className="h-[36rem] rounded-[1.75rem]" aria-busy aria-label="Loading" />;
  };

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="Calendar" />
      {content()}
      <ConnectCalendar />
    </div>
  );
}

function Calendar({ tasks }: { tasks: TaskView[] }) {
  const { data: jobs = [] } = useJobs();
  const [month, setMonth] = useState(() => firstOfMonth(new Date()));
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const tasksByDay = new Map<string, TaskView[]>();
  for (const task of tasks) {
    const day = taskDay(task);
    if (day) tasksByDay.set(day, [...(tasksByDay.get(day) ?? []), task]);
  }
  const shown = selected
    ? (tasksByDay.get(selected) ?? [])
    : tasks.filter((task) => !task.done && (task.kind === 'TODO' || isUpcomingInterview(task)));
  const changeMonth = (by: number) =>
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + by, 1));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-label="Month" className="glass p-3 md:p-6">
        <div className="mb-4 flex items-center gap-1 px-1">
          <h2
            className="mr-auto text-lg whitespace-nowrap md:text-2xl tracking-[-0.01em]"
            aria-live="polite"
          >
            {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
          </h2>
          <Button
            variant="ghost"
            onClick={() => {
              setMonth(firstOfMonth(new Date()));
              setSelected(null);
            }}
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <MonthGrid
          year={month.getFullYear()}
          month={month.getMonth()}
          tasksByDay={tasksByDay}
          selected={selected}
          onSelect={(day) => setSelected((current) => (current === day ? null : day))}
        />
      </section>
      <Panel title={selected ? formatDay(selected) : 'Coming up'}>
        {shown.length > 0 ? (
          <ul className="-mt-3 divide-y">
            {shown.map((task) => (
              <TaskItem key={task.id} task={task} showJob />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            {selected ? 'Nothing planned on this day.' : 'Nothing planned yet.'}
          </p>
        )}
        <div className="mt-5 border-t pt-5">
          {adding ? (
            <TaskForm
              // A new day starts the form again with that date.
              key={selected}
              jobs={jobs}
              day={selected ?? undefined}
              onAdded={() => setAdding(false)}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setAdding(true)}>
                <Plus aria-hidden /> {selected ? 'Add to this day' : 'Add a plan'}
              </Button>
              {selected && (
                <Button variant="ghost" onClick={() => setSelected(null)}>
                  Show all
                </Button>
              )}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

const firstOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
