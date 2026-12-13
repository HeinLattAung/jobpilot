import type { JobCard } from '@jobpilot/shared';
import { Loader2 } from 'lucide-react';
import { SCORE_TEXT } from '@/components/analysis/score-styles';
import { isRunning } from '@/hooks/useAnalysis';
import { scoreLevel } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ScoreBadge({ analysis }: { analysis: JobCard['analysis'] }) {
  if (isRunning(analysis)) {
    return (
      <span role="img" aria-label="Analyzing">
        <Loader2 className="text-muted-foreground size-4 animate-spin" aria-hidden />
      </span>
    );
  }
  if (analysis?.status !== 'DONE' || analysis.matchScore === null) {
    return (
      <span className="text-muted-foreground" aria-label="No match score">
        –
      </span>
    );
  }
  const level = scoreLevel(analysis.matchScore);
  return (
    <span className="flex items-center gap-3">
      <span
        data-level={level}
        aria-label={`Match score ${analysis.matchScore}%`}
        className="text-2xl leading-none font-light tracking-[-0.03em]"
      >
        {analysis.matchScore}%
      </span>
      <span className="bg-muted h-1 flex-1 rounded-full" aria-hidden>
        <span
          className={cn(
            'block h-full rounded-full bg-current shadow-[0_0_10px_0_currentColor]',
            SCORE_TEXT[level],
          )}
          style={{ width: `${analysis.matchScore}%` }}
        />
      </span>
    </span>
  );
}
