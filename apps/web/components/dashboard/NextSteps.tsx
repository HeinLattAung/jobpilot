import Link from 'next/link';
import type { JobCard, TaskView } from '@jobpilot/shared';
import { BellRing, ChevronRight, ListTodo, FileText, MessagesSquare, Send } from 'lucide-react';
import { nextSteps, type NextStep } from '@/lib/next-steps';

const ICONS: Record<NextStep['kind'], typeof Send> = {
  resume: FileText,
  task: ListTodo,
  interview: MessagesSquare,
  'follow-up': BellRing,
  apply: Send,
};

interface NextStepsProps {
  jobs: JobCard[];
  hasResume: boolean;
  tasks: TaskView[];
}

export function NextSteps({ jobs, hasResume, tasks }: NextStepsProps) {
  const steps = nextSteps(jobs, hasResume, tasks);
  if (steps.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        You are up to date. Add another job to keep going.
      </p>
    );
  }
  return (
    <ul className="-mx-2 grid">
      {steps.map(({ id, kind, href, title, detail }) => {
        const Icon = ICONS[kind];
        return (
          <li key={id}>
            <Link
              href={href}
              className="group hover:bg-muted/70 focus-visible:ring-ring flex items-center gap-3 rounded-2xl px-2 py-2.5 outline-none focus-visible:ring-2"
            >
              <span className="bg-accent text-primary grid size-11 shrink-0 place-items-center rounded-2xl">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{title}</span>
                <span className="text-muted-foreground truncate text-sm">{detail}</span>
              </span>
              <ChevronRight
                className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
