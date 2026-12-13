import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ResumeReviewView } from '@jobpilot/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResumeTab } from '@/components/resume-review/ResumeTab';
import { api } from '@/lib/api-client';
import { applySuggestions } from '@/lib/apply-suggestions';

vi.mock('@/lib/api-client', async (original) => ({
  ...(await original<typeof import('@/lib/api-client')>()),
  api: vi.fn(),
}));

const REVIEW: ResumeReviewView = {
  suggestions: [
    { original: 'Built a shop.', improved: 'Built a shop with React.', reason: 'React first' },
    { original: 'Wrote tests.', improved: 'Tested [which part].', reason: 'Testing' },
  ],
  outdated: false,
  createdAt: '2026-12-14T00:00:00.000Z',
};

let review: ResumeReviewView | null;

function Page() {
  const [selected, setSelected] = useState<string[]>([]);
  return <ResumeTab jobId="job" selected={selected} onSelectedChange={setSelected} />;
}

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Page />
    </QueryClientProvider>,
  );

describe('ResumeTab', () => {
  beforeEach(() => {
    review = REVIEW;
    vi.mocked(api).mockImplementation(async (path, options) => {
      if (path === '/ai-usage') return { used: 0, limit: 40 };
      if (path === '/resumes/active') return { text: 'Ada\n- Built a shop.\n- Wrote tests.' };
      if (options?.method === 'POST') review = REVIEW;
      return review;
    });
  });

  it('writes suggestions when there are none', async () => {
    review = null;
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Improve my resume' }));
    expect(await screen.findByText('2 lines to improve')).toBeInTheDocument();
  });

  it('copies the resume with only the ticked lines changed', async () => {
    const user = userEvent.setup();
    show();
    const [first] = await screen.findAllByLabelText('This is true, use it');
    expect(screen.getByRole('button', { name: 'Copy my resume with the changes' })).toBeDisabled();
    await user.click(first!);
    await user.click(screen.getByRole('button', { name: 'Copy my resume with 1 line changed' }));
    await expect(navigator.clipboard.readText()).resolves.toBe(
      'Ada\n- Built a shop with React.\n- Wrote tests.',
    );
  });

  it('does not offer the full resume when the suggestions are for an older one', async () => {
    review = { ...REVIEW, outdated: true };
    show();
    expect(await screen.findByText(/You saved another resume/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Copy my resume/ })).not.toBeInTheDocument();
  });
});

describe('applySuggestions', () => {
  it('inserts the text as it is, also with characters special to replace()', () => {
    const suggestion = { original: 'cheap', improved: '$& costs $1', reason: '' };
    expect(applySuggestions('very cheap', [suggestion])).toBe('very $& costs $1');
  });
});
