import type { InterviewAnswerView } from '@jobpilot/shared';
import { cn } from '@/lib/utils';
import { SCORE_TEXT } from '@/components/analysis/score-styles';
import { scoreLevel } from '@/lib/format';

const STEPS = Array.from({ length: 10 }, (_, index) => index + 1);

export function AnswerFeedback({ answer }: { answer: InterviewAnswerView }) {
  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-4">
        <p className="text-2xl font-semibold tracking-tight">
          {answer.score}
          <span className="text-muted-foreground text-base font-normal"> out of 10</span>
        </p>
        <div
          className={cn('flex flex-1 gap-1 sm:max-w-60', SCORE_TEXT[scoreLevel(answer.score * 10)])}
          aria-hidden
        >
          {STEPS.map((step) => (
            <span
              key={step}
              className={cn(
                'h-2 flex-1 rounded-full',
                step <= answer.score ? 'bg-current' : 'bg-muted',
              )}
            />
          ))}
        </div>
      </div>
      <dl className="grid gap-5 text-[0.9375rem] leading-relaxed sm:grid-cols-2">
        <div>
          <dt className="mb-1 text-sm font-semibold">What works</dt>
          <dd className="text-pretty">{answer.strength}</dd>
        </div>
        <div>
          <dt className="mb-1 text-sm font-semibold">What to change</dt>
          <dd className="text-pretty">{answer.improve}</dd>
        </div>
        <div className="bg-accent rounded-xl p-4 sm:col-span-2">
          <dt className="mb-1 text-sm font-semibold">You could say it like this</dt>
          <dd className="max-w-prose whitespace-pre-wrap">{answer.example}</dd>
          <dd className="text-muted-foreground mt-2 text-sm">
            Only say what is true for you. Replace any [brackets] with your own facts.
          </dd>
        </div>
      </dl>
      <details className="text-sm">
        <summary className="text-muted-foreground hover:text-foreground w-fit cursor-pointer">
          Your answer
        </summary>
        <p className="mt-2 max-w-prose break-words whitespace-pre-wrap">{answer.answer}</p>
      </details>
    </div>
  );
}
