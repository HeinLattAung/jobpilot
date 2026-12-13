import type { JobCard } from '@jobpilot/shared';

export function makeJob(changes: Partial<JobCard> = {}): JobCard {
  return {
    id: 'job-1',
    company: 'Acme',
    title: 'Full Stack Developer',
    url: null,
    location: null,
    salary: null,
    status: 'SAVED',
    position: 0,
    appliedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    analysis: null,
    ...changes,
  };
}

export const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
