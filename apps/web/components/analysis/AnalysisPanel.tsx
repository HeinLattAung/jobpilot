'use client';

import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/ErrorState';
import { SubmitButton } from '@/components/common/SubmitButton';
import { Button } from '@/components/ui/button';
import { isRunning, useAnalysis, useRequestAnalysis } from '@/hooks/useAnalysis';
import { useResume } from '@/hooks/useResume';
import { errorMessage } from '@/lib/api-client';
import { AnalysisSkeleton } from './AnalysisSkeleton';
import { MatchScoreRing } from './MatchScoreRing';
import { SkillChips } from './SkillChips';
import { TipsList } from './TipsList';

/** After this long the worker has probably been restarted, so the user may start again. */
const SLOW_MS = 2 * 60_000;

export function AnalysisPanel({ jobId }: { jobId: string }) {
  const { data: analysis, error, isPending, refetch, dataUpdatedAt } = useAnalysis(jobId);
  const { data: resume, isPending: resumePending } = useResume();
  const request = useRequestAnalysis(jobId);
  const start = () => request.mutate(undefined, { onError: (e) => toast.error(errorMessage(e)) });

  if (error && !analysis) return <ErrorState error={error} onRetry={() => void refetch()} />;

  const running = isRunning(analysis);
  const slow = running && dataUpdatedAt - new Date(analysis?.updatedAt ?? 0).getTime() > SLOW_MS;
  const startButton = (label: string, variant: 'default' | 'outline' = 'default') => (
    <SubmitButton type="button" variant={variant} pending={request.isPending} onClick={start}>
      {!request.isPending && <RefreshCw aria-hidden />}
      {label}
    </SubmitButton>
  );

  const content = () => {
    if (isPending || (!analysis && resumePending)) return <AnalysisSkeleton />;
    if (!analysis && !resume) {
      return (
        <Message text="Upload your resume to get an AI match score.">
          <Button asChild>
            <Link href="/resume">Upload resume</Link>
          </Button>
        </Message>
      );
    }
    if (!analysis) {
      return (
        <Message text="This job has not been compared with your resume yet.">
          {startButton('Analyze')}
        </Message>
      );
    }
    if (running) {
      return (
        <div className="grid gap-4">
          <AnalysisSkeleton />
          {slow && (
            <Message text="This is taking longer than usual.">
              {startButton('Start again', 'outline')}
            </Message>
          )}
        </div>
      );
    }
    if (analysis.status === 'FAILED' || analysis.matchScore === null) {
      return (
        <Message text={`${analysis.error ?? 'The analysis failed'}.`}>
          {startButton('Retry')}
        </Message>
      );
    }
    return (
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="flex flex-col items-center gap-4">
          <MatchScoreRing score={analysis.matchScore} />
          {startButton('Re-analyze', 'outline')}
        </div>
        <div className="grid min-w-0 flex-1 gap-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <SkillChips
              title="Matched"
              variant="matched"
              skills={analysis.matchedSkills}
              emptyText="No matching skills found in your resume."
            />
            <SkillChips
              title="Missing"
              variant="missing"
              skills={analysis.missingSkills}
              emptyText="Nothing missing. Your resume shows every required skill."
            />
          </div>
          <TipsList tips={analysis.tips} />
          <details className="text-sm">
            <summary className="text-muted-foreground hover:text-foreground w-fit cursor-pointer">
              All skills in this job
            </summary>
            <div className="mt-3 grid gap-5 lg:grid-cols-2">
              <SkillChips
                title="Required"
                variant="neutral"
                skills={analysis.requiredSkills}
                emptyText="None listed."
              />
              <SkillChips
                title="Nice to have"
                variant="neutral"
                skills={analysis.niceToHave}
                emptyText="None listed."
              />
            </div>
          </details>
        </div>
      </div>
    );
  };

  return (
    <section aria-label="AI match" className="bg-card rounded-xl border p-4 shadow-sm md:p-6">
      <p
        role="status"
        aria-live="polite"
        className={running ? 'text-muted-foreground mb-4 text-sm' : 'sr-only'}
      >
        {running && 'Analyzing…'}
        {analysis?.status === 'DONE' && `Analysis ready. Match score ${analysis.matchScore}.`}
        {analysis?.status === 'FAILED' && 'Analysis failed.'}
      </p>
      {content()}
    </section>
  );
}

function Message({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <p className="text-sm">{text}</p>
      {children}
    </div>
  );
}
