import { JobStatus, TaskKind, type JobCard, type TaskView } from '@jobpilot/shared';
import { followUpDays, isStrongMatch } from './format';
import { daysUntil, formatDue, isOverdue, isUpcomingInterview } from './tasks';

export interface NextStep {
  id: string;
  kind: 'resume' | 'task' | 'interview' | 'follow-up' | 'apply';
  href: string;
  title: string;
  detail: string;
}

const MAX_STEPS = 5;
/** How many days ahead a planned interview and a to-do are shown. */
const INTERVIEW_DAYS = 7;
const TODO_DAYS = 1;

/** What the user should do now, most urgent first. */
export function nextSteps(jobs: JobCard[], hasResume: boolean, tasks: TaskView[] = []): NextStep[] {
  const forJob = (job: JobCard, kind: NextStep['kind'], title: string, detail: string) => ({
    id: `${kind}-${job.id}`,
    kind,
    href: `/jobs/${job.id}`,
    title,
    detail,
  });

  const within = (task: TaskView, days: number) => (daysUntil(task) ?? Infinity) <= days;
  const planned = tasks.filter((task) => isUpcomingInterview(task) && within(task, INTERVIEW_DAYS));
  const plannedJobs = new Set(planned.map((task) => task.job.id));
  const plannedInterviews: NextStep[] = planned.map((task) => ({
    id: task.id,
    kind: 'interview',
    href: `/jobs/${task.job.id}?tab=interview`,
    title: `Prepare for ${task.job.company}`,
    detail: `${formatDue(task)}: ${task.title}`,
  }));
  const todos: NextStep[] = tasks
    .filter((task) => task.kind === TaskKind.TODO && !task.done && within(task, TODO_DAYS))
    .map((task) => ({
      id: task.id,
      kind: 'task',
      href: `/jobs/${task.job.id}?tab=plan`,
      title: task.title,
      detail: `${task.job.company}, ${isOverdue(task) ? 'late' : formatDue(task)?.toLowerCase()}`,
    }));

  const interviews = jobs
    .filter((job) => job.status === JobStatus.INTERVIEW && !plannedJobs.has(job.id))
    .map((job) => ({
      ...forJob(job, 'interview', `Prepare for ${job.company}`, `${job.title}, practice questions`),
      href: `/jobs/${job.id}?tab=interview`,
    }));
  const followUps = jobs
    .map((job) => ({ job, days: followUpDays(job) }))
    .filter((entry): entry is { job: JobCard; days: number } => entry.days !== null)
    .sort((a, b) => b.days - a.days)
    .map(({ job, days }) => ({
      ...forJob(
        job,
        'follow-up',
        `Follow up with ${job.company}`,
        `${job.title}, ${days} days quiet`,
      ),
      href: `/jobs/${job.id}?tab=email`,
    }));
  const toApply = jobs
    .filter((job) => job.status === JobStatus.SAVED && isStrongMatch(job))
    .sort((a, b) => (b.analysis?.matchScore ?? 0) - (a.analysis?.matchScore ?? 0))
    .map((job) =>
      forJob(
        job,
        'apply',
        `Apply to ${job.company}`,
        `${job.title}, ${job.analysis?.matchScore}% match`,
      ),
    );

  const resume: NextStep[] = hasResume
    ? []
    : [
        {
          id: 'resume',
          kind: 'resume',
          href: '/resume',
          title: 'Add your resume',
          detail: 'Match scores and cover letters need it',
        },
      ];
  return [...resume, ...plannedInterviews, ...todos, ...interviews, ...followUps, ...toApply].slice(
    0,
    MAX_STEPS,
  );
}
