import { describe, expect, it } from 'vitest';
import { filterJobs } from '@/lib/board';
import { nextSteps } from '@/lib/next-steps';
import { daysAgo, makeJob } from './job-factory';

const done = (matchScore: number) => ({ status: 'DONE' as const, matchScore });

const jobs = [
  makeJob({ id: 'weak', company: 'Weak', analysis: done(40) }),
  makeJob({ id: 'good', company: 'Good', analysis: done(80) }),
  makeJob({ id: 'best', company: 'Best', analysis: done(95) }),
  makeJob({ id: 'quiet', company: 'Quiet', status: 'APPLIED', appliedAt: daysAgo(9) }),
  makeJob({ id: 'older', company: 'Older', status: 'APPLIED', appliedAt: daysAgo(20) }),
  makeJob({ id: 'fresh', company: 'Fresh', status: 'APPLIED', appliedAt: daysAgo(1) }),
  makeJob({ id: 'talk', company: 'Talk', status: 'INTERVIEW', appliedAt: daysAgo(20) }),
];

describe('nextSteps', () => {
  it('puts interviews first, then the quietest applications, then the best matches', () => {
    expect(nextSteps(jobs, true).map((step) => step.title)).toEqual([
      'Prepare for Talk',
      'Follow up with Older',
      'Follow up with Quiet',
      'Apply to Best',
      'Apply to Good',
    ]);
  });

  it('asks for a resume before anything else', () => {
    expect(nextSteps(jobs, false)[0]).toMatchObject({ kind: 'resume', href: '/resume' });
    expect(nextSteps([], true)).toEqual([]);
  });
});

describe('board views', () => {
  it('filters by view and text together', () => {
    const ids = (query: string, view: 'all' | 'strong' | 'follow-up') =>
      filterJobs(jobs, query, view).map((job) => job.id);
    expect(ids('', 'all')).toHaveLength(jobs.length);
    expect(ids('', 'strong')).toEqual(['good', 'best']);
    expect(ids('', 'follow-up')).toEqual(['quiet', 'older']);
    expect(ids('BEST', 'strong')).toEqual(['best']);
  });
});
