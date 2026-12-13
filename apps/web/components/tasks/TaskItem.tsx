'use client';

import Link from 'next/link';
import { calendarFile, type TaskView } from '@jobpilot/shared';
import { CalendarPlus, Download, Ellipsis, Trash2, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDeleteTask, useUpdateTask } from '@/hooks/useTasks';
import { formatDue, googleCalendarUrl, isOverdue } from '@/lib/tasks';
import { cn } from '@/lib/utils';

/** `showJob` links to the job, for lists with tasks of several jobs. */
export function TaskItem({ task, showJob = false }: { task: TaskView; showJob?: boolean }) {
  const update = useUpdateTask(task.id);
  const remove = useDeleteTask(task.id);
  const due = formatDue(task);
  const overdue = isOverdue(task);
  const googleUrl = googleCalendarUrl(task);

  return (
    <li className="flex items-start gap-3 py-3">
      <input
        type="checkbox"
        checked={task.done}
        onChange={(event) => update.mutate({ done: event.target.checked })}
        aria-label={`Done: ${task.title}`}
        className="accent-brand focus-visible:ring-ring mt-0.5 size-5 shrink-0 cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className={cn('break-words', task.done && 'text-muted-foreground line-through')}>
          {task.kind === 'INTERVIEW' && (
            <Video
              className="text-primary mr-1.5 inline size-4 align-[-0.15em]"
              role="img"
              aria-label="Interview"
            />
          )}
          {task.title}
        </p>
        {showJob && (
          <Link
            href={`/jobs/${task.job.id}?tab=plan`}
            className="text-muted-foreground hover:text-foreground truncate text-sm underline-offset-4 hover:underline"
          >
            {task.job.company}, {task.job.title}
          </Link>
        )}
        {due && (
          <p className={cn('text-sm', overdue ? 'text-destructive' : 'text-muted-foreground')}>
            {overdue ? `Late: ${due}` : due}
          </p>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${task.title}`}>
            <Ellipsis aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          {googleUrl && (
            <>
              <DropdownMenuItem asChild>
                <a href={googleUrl} target="_blank" rel="noopener noreferrer">
                  <CalendarPlus aria-hidden /> Add to Google Calendar
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => download(task)}>
                <Download aria-hidden /> Download calendar file
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuItem
            variant="destructive"
            disabled={remove.isPending}
            onSelect={() => remove.mutate()}
          >
            <Trash2 aria-hidden /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

function download(task: TaskView) {
  const url = URL.createObjectURL(new Blob([calendarFile([task])], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${task.job.company.replace(/[^\p{L}\p{N}]+/gu, '-')}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
