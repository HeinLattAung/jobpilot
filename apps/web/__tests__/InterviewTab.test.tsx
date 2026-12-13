import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { InterviewQuestionView } from '@jobpilot/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InterviewTab, type Drafts } from '@/components/interview/InterviewTab';
import { api } from '@/lib/api-client';

vi.mock('@/lib/api-client', async (original) => ({
  ...(await original<typeof import('@/lib/api-client')>()),
  api: vi.fn(),
}));

const FIRST: InterviewQuestionView = {
  id: 'q1',
  kind: 'EXPERIENCE',
  question: 'What did you build?',
  answers: [],
};
const SECOND: InterviewQuestionView = {
  id: 'q2',
  kind: 'GAP',
  question: 'How would you learn Go?',
  answers: [],
};
const feedback = {
  strength: 'A real project.',
  improve: 'Name a result.',
  example: 'I built a board.',
  createdAt: '2026-12-14T00:00:00.000Z',
};

let questions: InterviewQuestionView[];

function Page() {
  const [drafts, setDrafts] = useState<Drafts>({});
  return <InterviewTab jobId="job" drafts={drafts} onDraftsChange={setDrafts} />;
}

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Page />
    </QueryClientProvider>,
  );

describe('InterviewTab', () => {
  beforeEach(() => {
    questions = [FIRST, SECOND];
    vi.mocked(api).mockImplementation(async (path, options) => {
      if (path === '/ai-usage') return { used: 4, limit: 40 };
      if (path === '/resumes/active') return { text: 'resume' };
      if (path.endsWith('/answers')) {
        const { answer } = options?.body as { answer: string };
        const score = answer.includes('result') ? 8 : 5;
        const previous = questions[0]!;
        const next = { id: `a${previous.answers.length}`, answer, score, ...feedback };
        questions = [{ ...previous, answers: [next, ...previous.answers] }, SECOND];
        return questions[0];
      }
      if (options?.method === 'POST') return (questions = [FIRST, SECOND]);
      return questions;
    });
  });

  it('writes the questions when there are none', async () => {
    questions = [];
    show();
    expect(await screen.findByText('36 of 40 AI requests left today')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Write my questions' }));
    expect(await screen.findByText('2 questions to practice')).toBeInTheDocument();
  });

  it('checks the answer, shows feedback and lets the user improve it', async () => {
    show();
    const field = await screen.findByLabelText('Your answer');
    await userEvent.type(field, 'A board');
    await userEvent.click(screen.getByRole('button', { name: 'Get feedback' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 20 characters');

    await userEvent.type(field, ' for job applications');
    await userEvent.click(screen.getByRole('button', { name: 'Get feedback' }));
    expect(await screen.findByText('Name a result.')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 answered, 5 out of 10 on average')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Improve my answer' }));
    const again = screen.getByLabelText('Your answer');
    expect(again).toHaveValue('A board for job applications');
    await userEvent.type(again, ', with a result');
    await userEvent.click(screen.getByRole('button', { name: 'Get feedback' }));
    expect(await screen.findByText('Earlier scores: 5')).toBeInTheDocument();
  });

  it('asks before it deletes answers', async () => {
    questions = [
      { ...FIRST, answers: [{ id: 'a', answer: 'old', score: 5, ...feedback }] },
      SECOND,
    ];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'New questions' }));
    expect(screen.getByText('Replace these questions?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Write new questions' }));
    expect(await screen.findByText('2 questions to practice')).toBeInTheDocument();
  });
});
