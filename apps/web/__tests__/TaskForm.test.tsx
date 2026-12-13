import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskForm } from '@/components/tasks/TaskForm';

function setup() {
  const fetchMock = vi.fn<typeof fetch>(async () =>
    Response.json({ success: true, message: 'Added', data: {} }),
  );
  vi.stubGlobal('fetch', fetchMock);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TaskForm jobId="job-1" />
    </QueryClientProvider>,
  );
  return fetchMock;
}

describe('TaskForm', () => {
  it('adds a to-do without a date and clears the field', async () => {
    const fetchMock = setup();
    await userEvent.type(screen.getByLabelText(/What/), 'Send portfolio');
    await userEvent.click(screen.getByRole('button', { name: 'Add to-do' }));
    await vi.waitFor(() => expect(screen.getByLabelText(/What/)).toHaveValue(''));
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/jobs/job-1/tasks');
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      kind: 'TODO',
      title: 'Send portfolio',
      dueAt: null,
    });
  });

  it('asks for the date and time of an interview', async () => {
    const fetchMock = setup();
    await userEvent.click(screen.getByRole('radio', { name: 'Interview' }));
    await userEvent.type(screen.getByLabelText(/What/), 'Video call');
    await userEvent.click(screen.getByRole('button', { name: 'Add interview' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Choose the date and time');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
