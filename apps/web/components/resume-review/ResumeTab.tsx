'use client';

import Link from 'next/link';
import type { ResumeSuggestion } from '@jobpilot/shared';
import { Copy, FileText, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { AiUsageNote } from '@/components/interview/AiUsageNote';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useResume } from '@/hooks/useResume';
import { useResumeReview, useReviewResume } from '@/hooks/useResumeReview';
import { errorMessage } from '@/lib/api-client';
import { applySuggestions, hasPlaceholder } from '@/lib/apply-suggestions';
import { SuggestionItem } from './SuggestionItem';

interface ResumeTabProps {
  jobId: string;
  /** The original lines of the suggestions the user wants; kept by the page between tabs. */
  selected: string[];
  onSelectedChange: (selected: string[]) => void;
}

export function ResumeTab({ jobId, selected, onSelectedChange }: ResumeTabProps) {
  const { data: review, error, refetch } = useResumeReview(jobId);
  const { data: resume, isPending: resumePending } = useResume();
  const write = useReviewResume(jobId);

  if (error && review === undefined) {
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  }
  if (review === undefined || resumePending) return <Skeleton className="h-64 w-full" />;
  if (!resume) {
    return (
      <EmptyState
        icon={FileText}
        text="Add your resume first. Then the AI can show which lines to change for this job."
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
      onSuccess: () => onSelectedChange([]),
      onError: (e) => toast.error(errorMessage(e)),
    });

  if (write.isPending) {
    return (
      <div className="grid gap-4" aria-busy>
        <p role="status" className="text-muted-foreground text-sm">
          Comparing your resume with this job…
        </p>
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-36 w-full" />
        ))}
      </div>
    );
  }
  if (!review) {
    return (
      <EmptyState
        icon={FileText}
        text="See which lines of your resume to reword for this job. Your facts stay the same; only the wording changes."
        action={
          <div className="grid justify-items-center gap-3">
            <Button onClick={start}>Improve my resume</Button>
            <AiUsageNote />
          </div>
        }
      />
    );
  }

  const chosen = review.suggestions.filter(({ original }) => selected.includes(original));
  const toggle = ({ original }: ResumeSuggestion, on: boolean) =>
    onSelectedChange(on ? [...selected, original] : selected.filter((line) => line !== original));

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <p className="font-medium">{lines(review.suggestions.length)} to improve</p>
          <AiUsageNote />
        </div>
        <Button variant="outline" onClick={start}>
          <RefreshCw aria-hidden /> New suggestions
        </Button>
      </div>
      {review.outdated && (
        <p className="bg-warning/15 rounded-lg px-3 py-2 text-sm">
          You saved another resume after these were written. Get new suggestions to match it.
        </p>
      )}
      <ul className="divide-y border-y">
        {review.suggestions.map((suggestion, index) => (
          <SuggestionItem
            key={suggestion.original}
            id={`suggestion-${index}`}
            suggestion={suggestion}
            selected={selected.includes(suggestion.original)}
            onSelectedChange={(on) => toggle(suggestion, on)}
            onCopy={() => void copy(suggestion.improved, 'Line copied')}
          />
        ))}
      </ul>
      {!review.outdated && (
        <div className="grid justify-items-start gap-3">
          <Button
            disabled={chosen.length === 0}
            onClick={() =>
              void copy(applySuggestions(resume.text, chosen), 'Resume copied', chosen)
            }
          >
            <Copy aria-hidden />
            {chosen.length === 0
              ? 'Copy my resume with the changes'
              : `Copy my resume with ${lines(chosen.length)} changed`}
          </Button>
          <p className="text-muted-foreground max-w-prose text-sm">
            {chosen.length === 0
              ? 'Tick the lines you want to use. '
              : 'This copies the text only, without the design of your file. '}
            After you update your file,{' '}
            <Link href="/resume" className="text-foreground underline underline-offset-4">
              save it as your resume
            </Link>{' '}
            and re-analyze this job to see your new score.
          </p>
        </div>
      )}
    </div>
  );
}

const lines = (count: number) => `${count} ${count === 1 ? 'line' : 'lines'}`;

async function copy(text: string, done: string, chosen?: ResumeSuggestion[]) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    toast.error('Could not copy. Select the text and copy it yourself.');
    return;
  }
  const unfinished = chosen ? chosen.some((s) => hasPlaceholder(s.improved)) : hasPlaceholder(text);
  toast.success(done, {
    description: unfinished ? 'Replace the [brackets] before you send it.' : undefined,
  });
}
