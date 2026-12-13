import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResumeForm } from '@/components/resume/ResumeForm';

describe('ResumeForm', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () =>
      Response.json({ success: true, message: 'Resume saved', data: {} }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ResumeForm hasResume={false} />
      </QueryClientProvider>,
    );
  });

  it('checks pasted text, then sends it', async () => {
    await userEvent.click(screen.getByRole('tab', { name: 'Paste text' }));
    const field = screen.getByLabelText('Resume text');
    await userEvent.type(field, 'Too short');
    await userEvent.click(screen.getByRole('button', { name: 'Save resume' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 200 characters');
    expect(fetchMock).not.toHaveBeenCalled();

    const text = 'React developer. '.repeat(20).trim();
    await userEvent.clear(field);
    await userEvent.click(field);
    await userEvent.paste(text);
    await userEvent.click(screen.getByRole('button', { name: 'Save resume' }));
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({ text });
  });

  it('rejects files that are too large before uploading', async () => {
    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'cv.pdf', {
      type: 'application/pdf',
    });
    await userEvent.upload(screen.getByTestId('resume-file'), file);
    expect(screen.getByRole('alert')).toHaveTextContent('larger than 2 MB');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
