import { useState } from 'react';
import type { EmailInput } from '@jobpilot/shared';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailTab, type EmailDraft } from '@/components/email/EmailTab';
import { makeJob } from './job-factory';

const mutate = vi.fn();
vi.mock('@/hooks/useResume', () => ({ useResume: () => ({ data: {}, isPending: false }) }));
vi.mock('@/hooks/useInterview', () => ({ useAiUsage: () => ({}) }));
vi.mock('@/hooks/useEmail', () => ({ useWriteEmail: () => ({ mutate, isPending: false }) }));

const answer = (email: object) =>
  mutate.mockImplementation((_: EmailInput, { onSuccess }) => onSuccess(email));

function Page({ draft: initial }: { draft: EmailDraft }) {
  const [draft, setDraft] = useState(initial);
  const job = { ...makeJob({ status: 'APPLIED' }), description: 'd', notes: null, history: [] };
  return <EmailTab job={job as never} draft={draft} onDraftChange={setDraft} />;
}

beforeEach(() => {
  mutate.mockReset();
});

describe('EmailTab', () => {
  it('suggests asking for news after applying, and opens the edited email in Gmail', () => {
    answer({ subject: 'Dev & more', body: 'Dear [name of the recruiter],' });
    render(<Page draft={{}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Write email' }));
    expect(mutate.mock.calls[0]?.[0]).toEqual({ kind: 'FOLLOW_UP', tone: 'FORMAL', notes: '' });
    expect(screen.getByText(/Fill in before you send/)).toHaveTextContent(
      '[name of the recruiter]',
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'Dear Ann,\n\nHi + bye' },
    });
    expect(screen.queryByText(/Fill in before you send/)).toBeNull();
    const url = new URL(
      screen.getByRole<HTMLAnchorElement>('link', { name: /Open in Gmail/ }).href,
    );
    expect(url.searchParams.get('su')).toBe('Dev & more');
    expect(url.searchParams.get('body')).toBe('Dear Ann,\n\nHi + bye');
    expect(screen.getByRole('link', { name: 'Open in mail app' })).toHaveAttribute(
      'href',
      'mailto:?subject=Dev%20%26%20more&body=Dear%20Ann%2C%0D%0A%0D%0AHi%20%2B%20bye',
    );
  });

  it('sends their email along for a reply, which is copied and not opened', () => {
    answer({ subject: 'Re: Dev', body: 'Dear Ann,' });
    render(<Page draft={{ kind: 'REPLY', notes: 'Yes' }} />);
    fireEvent.change(screen.getByLabelText('Their email'), {
      target: { value: 'Are you free on Monday? ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Write email' }));
    expect(mutate.mock.calls[0]?.[0]).toMatchObject({
      kind: 'REPLY',
      received: 'Are you free on Monday?',
    });
    expect(screen.getByRole('button', { name: 'Copy text' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Gmail/ })).toBeNull();
  });
});
