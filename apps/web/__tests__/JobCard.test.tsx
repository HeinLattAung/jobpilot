import { render, screen } from '@testing-library/react';
import type { JobCard as Job } from '@jobpilot/shared';
import { describe, expect, it } from 'vitest';
import { JobCard } from '@/components/board/JobCard';
import { daysAgo, makeJob } from './job-factory';

const show = (changes: Partial<Job>) => render(<JobCard job={makeJob(changes)} />);

describe('JobCard', () => {
  it.each([
    [75, 'success'],
    [74, 'warning'],
    [50, 'warning'],
    [49, 'danger'],
  ])('shows a score of %i as %s', (matchScore, level) => {
    show({ analysis: { status: 'DONE', matchScore } });
    expect(screen.getByText(`${matchScore}%`)).toHaveAttribute('data-level', level);
  });

  it('shows a spinner while analyzing and a dash without a score', () => {
    show({ analysis: { status: 'PROCESSING', matchScore: 80 } });
    expect(screen.getByLabelText('Analyzing')).toBeInTheDocument();
    expect(screen.queryByText('80%')).not.toBeInTheDocument();
    show({ id: 'job-2', analysis: { status: 'FAILED', matchScore: null } });
    expect(screen.getByLabelText('No match score')).toHaveTextContent('–');
  });

  it('suggests a follow-up only after 7 days in Applied', () => {
    show({ status: 'APPLIED', appliedAt: daysAgo(7.5) });
    expect(screen.getByText('Follow up (7 days)')).toBeInTheDocument();
  });

  it.each([
    ['almost 7 days', { status: 'APPLIED', appliedAt: daysAgo(6.9) }],
    ['another column', { status: 'INTERVIEW', appliedAt: daysAgo(30) }],
  ] as const)('shows no follow-up reminder for %s', (_, changes) => {
    show(changes);
    expect(screen.queryByText(/follow up/i)).not.toBeInTheDocument();
  });
});
