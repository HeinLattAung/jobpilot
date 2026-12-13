import { JobStatus, type JobCard } from '@jobpilot/shared';
import { followUpDays, isStrongMatch } from './format';

export interface NextStep {
  id: string;
  kind: 'resume' | 'interview' | 'follow-up' | 'apply';
  href: string;
  title: string;
  detail: string;
}

const MAX_STEPS = 5;

/** What the user should do now, most urgent first. */
export function nextSteps(jobs: JobCard[], hasResume: boolean): NextStep[] {
  const forJob = (job: JobCard, kind: NextStep['kind'], title: string, detail: string) => ({
    id: `${kind}-${job.id}`,
    kind,
    href: `/jobs/${job.id}`,
    title,
    detail,
  });

  const interviews = jobs
    .filter((job) => job.status === JobStatus.INTERVIEW)
    .map((job) => ({
      ...forJob(job, 'interview', `Prepare for ${job.company}`, `${job.title}, practice questions`),
      href: `/jobs/${job.id}?tab=interview`,
    }));
  const followUps = jobs
    .map((job) => ({ job, days: followUpDays(job) }))
    .filter((entry): entry is { job: JobCard; days: number } => entry.days !== null)
    .sort((a, b) => b.days - a.days)
    .map(({ job, days }) =>
      forJob(job, 'follow-up', `Follow up with ${job.company}`, `${job.title}, ${days} days quiet`),
    );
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
  return [...resume, ...interviews, ...followUps, ...toApply].slice(0, MAX_STEPS);
}
