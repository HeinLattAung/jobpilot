import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FoundJob } from '@jobpilot/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FoundJobItem } from '@/components/find-jobs/FoundJobItem';
import { api } from '@/lib/api-client';

vi.mock('@/lib/api-client', async (original) => ({
  ...(await original<typeof import('@/lib/api-client')>()),
  api: vi.fn(),
}));

const job: FoundJob = {
  id: 'jobicy-1',
  source: 'Jobicy',
  title: 'React Developer',
  company: 'Acme',
  location: 'Remote, Thailand',
  salary: null,
  url: 'https://jobicy.com/jobs/1',
  postedAt: '2026-12-01T00:00:00.000Z',
  description: 'We build tools for travellers.',
};

const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ul>
        <FoundJobItem job={job} />
      </ul>
    </QueryClientProvider>,
  );

describe('FoundJobItem', () => {
  beforeEach(() => vi.mocked(api).mockReset());

  it('names its source, opens the text and saves the job', async () => {
    vi.mocked(api).mockImplementation(async (_path, options) =>
      options?.method === 'POST' ? { id: 'saved-1' } : [],
    );
    show();
    expect(screen.getByRole('link', { name: /Jobicy/ })).toHaveAttribute('href', job.url);
    await userEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(screen.getByText(job.description)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Save React Developer' }));
    expect(await screen.findByRole('link', { name: 'Open saved job' })).toHaveAttribute(
      'href',
      '/jobs/saved-1',
    );
    expect(vi.mocked(api)).toHaveBeenCalledWith(
      '/jobs',
      expect.objectContaining({ body: expect.objectContaining({ url: job.url }) }),
    );
  });

  it('knows a job that is already on the board', async () => {
    vi.mocked(api).mockResolvedValue([{ id: 'old', url: job.url, analysis: null }]);
    show();
    expect(await screen.findByRole('link', { name: 'Open saved job' })).toHaveAttribute(
      'href',
      '/jobs/old',
    );
  });
});
