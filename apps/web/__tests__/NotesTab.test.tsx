import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JobDetail } from '@jobpilot/shared';
import { describe, expect, it, vi } from 'vitest';
import { NotesTab } from '@/components/job/NotesTab';
import { makeJob } from './job-factory';

const job = (notes: string): JobDetail => ({
  ...makeJob(),
  description: 'A job',
  notes,
  analysis: null,
  history: [],
});

function setup() {
  const fetchMock = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchMock);
  const client = new QueryClient();
  const tab = (notes: string) => (
    <QueryClientProvider client={client}>
      <NotesTab job={job(notes)} />
    </QueryClientProvider>
  );
  const { rerender } = render(tab('old'));
  return { fetchMock, setSaved: (notes: string) => rerender(tab(notes)) };
}

describe('NotesTab', () => {
  it('saves what was typed when the field is left', async () => {
    const { fetchMock } = setup();
    fetchMock.mockImplementation(async () =>
      Response.json({ success: true, message: 'OK', data: job('old and new') }),
    );
    await userEvent.type(screen.getByLabelText('Notes'), ' and new');
    await userEvent.tab();
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      notes: 'old and new',
    });
  });

  it('shows newer saved notes, and does not save when nothing was typed', async () => {
    const { fetchMock, setSaved } = setup();
    setSaved('newer');
    expect(screen.getByLabelText('Notes')).toHaveValue('newer');
    await userEvent.click(screen.getByLabelText('Notes'));
    await userEvent.tab();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the text and says so when saving fails', async () => {
    const { fetchMock } = setup();
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await userEvent.type(screen.getByLabelText('Notes'), '!');
    await userEvent.tab();
    expect(await screen.findByText(/Not saved/)).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toHaveValue('old!');
  });
});
