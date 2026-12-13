import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CommandPaletteProvider } from '@/components/layout/CommandPalette';
import { makeJob } from './job-factory';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/hooks/useJobs', () => ({
  useJobs: () => ({
    data: [
      makeJob({ id: 'a', title: 'Full Stack Developer', company: 'Northwind Labs' }),
      makeJob({ id: 'b', title: 'Senior Platform Engineer', company: 'Cobalt Health' }),
    ],
  }),
}));

// jsdom has neither, and the palette's library needs both.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Element.prototype.scrollIntoView = () => undefined;

describe('CommandPalette', () => {
  it('opens with Ctrl+K, finds a job by company and opens it', async () => {
    render(<CommandPaletteProvider>page</CommandPaletteProvider>);
    await userEvent.keyboard('{Control>}k{/Control}');
    await userEvent.type(screen.getByPlaceholderText('Find a job or page'), 'north stack');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');
    expect(push).toHaveBeenCalledWith('/jobs/a');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
