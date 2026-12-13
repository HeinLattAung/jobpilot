import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JobDetail } from '@jobpilot/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RouteStepper } from '@/components/job/RouteStepper';
import { makeJob } from './job-factory';

const move = vi.fn();
vi.mock('@/hooks/useMoveJob', () => ({ useMoveJob: () => move }));

const job = (status: JobDetail['status']) =>
  ({
    ...makeJob({ status }),
    description: '',
    notes: null,
    history: [{ from: null, to: 'SAVED', changedAt: '2026-12-02T10:00:00.000Z' }],
  }) as JobDetail;

describe('RouteStepper', () => {
  beforeEach(() => move.mockReset());

  it('marks the current step, dates the passed ones and moves the job on click', async () => {
    const applied = job('APPLIED');
    render(<RouteStepper job={applied} />);
    const current = screen.getByRole('button', { name: 'Applied' });
    expect(current).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('2 Dec')).toBeInTheDocument();

    await userEvent.click(current);
    expect(move).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Interview' }));
    expect(move).toHaveBeenCalledWith(applied, { status: 'INTERVIEW' });
    await userEvent.click(screen.getByRole('button', { name: 'Mark as rejected' }));
    expect(move).toHaveBeenLastCalledWith(applied, { status: 'REJECTED' });
  });

  it('lets a rejected job be reopened', async () => {
    const rejected = job('REJECTED');
    render(<RouteStepper job={rejected} />);
    expect(screen.getByText(/Choose a step to reopen/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Saved/ }));
    expect(move).toHaveBeenCalledWith(rejected, { status: 'SAVED' });
  });
});
