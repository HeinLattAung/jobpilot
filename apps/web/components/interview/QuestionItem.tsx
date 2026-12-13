'use client';

import { useState } from 'react';
import {
  interviewAnswerSchema,
  type InterviewQuestionView,
  type QuestionKind,
} from '@jobpilot/shared';
import { ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { FormField } from '@/components/common/FormField';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAnswerQuestion } from '@/hooks/useInterview';
import { errorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { AnswerFeedback } from './AnswerFeedback';

const KIND_LABELS: Record<QuestionKind, string> = {
  EXPERIENCE: 'Your experience',
  TECHNICAL: 'Technical',
  GAP: 'Skill to learn',
};

interface QuestionItemProps {
  jobId: string;
  question: InterviewQuestionView;
  open: boolean;
  onToggle: () => void;
  /** What the user has typed; undefined when they are not writing. */
  draft: string | undefined;
  onDraftChange: (draft: string | undefined) => void;
}

export function QuestionItem({
  jobId,
  question,
  open,
  onToggle,
  draft,
  onDraftChange,
}: QuestionItemProps) {
  const review = useAnswerQuestion(jobId, question.id);
  const [error, setError] = useState<string>();
  const [latest, ...earlier] = question.answers;
  const writing = !latest || draft !== undefined;
  const panelId = `question-${question.id}`;

  const submit = () => {
    const input = interviewAnswerSchema.safeParse({ answer: draft ?? '' });
    setError(input.error?.issues[0]?.message);
    if (!input.success) return;
    review.mutate(input.data, {
      onSuccess: () => onDraftChange(undefined),
      onError: (e) => toast.error(errorMessage(e)),
    });
  };

  return (
    <li>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="focus-visible:ring-ring flex w-full items-start gap-4 rounded-lg py-4 text-left outline-none focus-visible:ring-2"
        >
          <span className="grid min-w-0 flex-1 gap-1">
            <span className="text-muted-foreground text-sm">{KIND_LABELS[question.kind]}</span>
            <span className="text-base font-medium text-pretty">{question.question}</span>
          </span>
          {latest && !open && (
            <span className="mt-0.5 text-sm font-semibold whitespace-nowrap">
              {latest.score}/10<span className="sr-only"> for your latest answer</span>
            </span>
          )}
          <ChevronDown
            className={cn(
              'text-muted-foreground mt-0.5 size-5 shrink-0 transition-transform',
              open && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="pb-6" aria-busy={review.isPending}>
        {!open ? null : writing ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
            className="grid gap-4"
          >
            <FormField
              id={`${panelId}-answer`}
              label="Your answer"
              hint="Write it the way you would say it. Name a real example and the result."
              error={error}
            >
              {(props) => (
                <Textarea
                  {...props}
                  className="min-h-36 leading-relaxed"
                  value={draft ?? ''}
                  readOnly={review.isPending}
                  onChange={(event) => onDraftChange(event.target.value)}
                />
              )}
            </FormField>
            <div className="flex flex-wrap gap-2">
              <SubmitButton pending={review.isPending}>
                {review.isPending ? 'Reading your answer' : 'Get feedback'}
              </SubmitButton>
              {latest && !review.isPending && (
                <Button type="button" variant="ghost" onClick={() => onDraftChange(undefined)}>
                  Back to feedback
                </Button>
              )}
            </div>
          </form>
        ) : (
          <div className="grid gap-5">
            <AnswerFeedback answer={latest} />
            <div className="flex flex-wrap items-center gap-4">
              {/* Starts from the last answer, because improving it is the exercise. */}
              <Button variant="outline" onClick={() => onDraftChange(latest.answer)}>
                Improve my answer
              </Button>
              {earlier.length > 0 && (
                <p className="text-muted-foreground text-sm">
                  Earlier scores:{' '}
                  {earlier
                    .map((answer) => answer.score)
                    .reverse()
                    .join(', ')}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
