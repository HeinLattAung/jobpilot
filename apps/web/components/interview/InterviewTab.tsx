'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { InterviewQuestionView } from '@jobpilot/shared';
import { FileText, MessagesSquare, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useInterview, useWriteQuestions } from '@/hooks/useInterview';
import { useResume } from '@/hooks/useResume';
import { errorMessage } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-store';
import { AiUsageNote } from './AiUsageNote';
import { QuestionItem } from './QuestionItem';

/** Unfinished answers by question id. */
export type Drafts = Record<string, string | undefined>;

interface InterviewTabProps {
  jobId: string;
  /** Kept by the page, so switching tabs does not lose them. */
  drafts: Drafts;
  onDraftsChange: React.Dispatch<React.SetStateAction<Drafts>>;
}

export function InterviewTab({ jobId, drafts, onDraftsChange }: InterviewTabProps) {
  const { user } = useAuth();
  const { data: questions, error, refetch } = useInterview(jobId);
  const { data: resume, isPending: resumePending } = useResume();
  const write = useWriteQuestions(jobId);
  /** Undefined until the user opens or closes one; then the first open question is shown. */
  const [openId, setOpenId] = useState<string | null>();
  const [confirming, setConfirming] = useState(false);

  if (error && !questions) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!questions || resumePending) return <Skeleton className="h-64 w-full" />;
  if (!resume) {
    return (
      <EmptyState
        icon={FileText}
        text="The questions come from your resume and this job, so add your resume first."
        action={
          <Button asChild>
            <Link href="/resume">Upload resume</Link>
          </Button>
        }
      />
    );
  }

  const start = () =>
    write.mutate(undefined, {
      onSuccess: () => setOpenId(undefined),
      onError: (e) => toast.error(errorMessage(e)),
    });

  if (write.isPending) {
    return (
      <div className="grid gap-4" aria-busy>
        <p role="status" className="text-muted-foreground text-sm">
          Writing questions from this job and your resume…
        </p>
        {[1, 2, 3, 4].map((key) => (
          <Skeleton key={key} className="h-16 w-full" />
        ))}
      </div>
    );
  }
  if (questions.length === 0) {
    return (
      <EmptyState
        icon={MessagesSquare}
        text="Practice with 8 questions you are likely to get for this job. You write an answer, and the AI tells you what works and how to say it better."
        action={
          <div className="grid justify-items-center gap-3">
            <SubmitButton type="button" pending={false} onClick={start}>
              Write my questions
            </SubmitButton>
            <AiUsageNote />
          </div>
        }
      />
    );
  }

  const answered = questions.filter((question) => question.answers.length > 0);
  const firstOpen = questions.find((question) => question.answers.length === 0) ?? questions[0];
  const shown = openId === undefined ? firstOpen?.id : openId;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <p className="font-medium">{progressText(questions.length, answered)}</p>
          <AiUsageNote />
        </div>
        <Button
          variant="outline"
          onClick={() => (answered.length > 0 ? setConfirming(true) : start())}
        >
          <RefreshCw aria-hidden /> New questions
        </Button>
      </div>
      {user?.isDemo && (
        <p className="bg-accent rounded-lg px-3 py-2 text-sm">
          Other visitors of the demo can read your answers, so leave out personal details.
        </p>
      )}
      <ol className="divide-y border-t">
        {questions.map((question) => (
          <QuestionItem
            key={question.id}
            jobId={jobId}
            question={question}
            open={question.id === shown}
            // Null closes all of them.
            onToggle={() => setOpenId(question.id === shown ? null : question.id)}
            draft={drafts[question.id]}
            onDraftChange={(draft) => {
              // Keep this question open when its first answer is saved.
              setOpenId((current) => (current === undefined ? question.id : current));
              onDraftsChange((current) => ({ ...current, [question.id]: draft }));
            }}
          />
        ))}
      </ol>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Replace these questions?"
        description="Your answers and feedback for this job are deleted too. This cannot be undone."
        confirmLabel="Write new questions"
        onConfirm={start}
      />
    </div>
  );
}

function progressText(total: number, answered: InterviewQuestionView[]): string {
  if (answered.length === 0) return `${total} questions to practice`;
  const sum = answered.reduce((points, { answers }) => points + (answers[0]?.score ?? 0), 0);
  const average = Math.round((sum / answered.length) * 10) / 10;
  return `${answered.length} of ${total} answered, ${average} out of 10 on average`;
}
