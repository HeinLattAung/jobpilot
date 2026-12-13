import type { JobCard } from '@jobpilot/shared';
import { Loader2 } from 'lucide-react';
import { SCORE_BADGE } from '@/components/analysis/score-styles';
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
    <span
      data-level={level}
      aria-label={`Match score ${analysis.matchScore}%`}
      className={cn(
        'text-foreground shrink-0 rounded-md px-1.5 py-0.5 text-xs font-semibold',
        SCORE_BADGE[level],
      )}
    >
      {analysis.matchScore}%
    </span>
  );
}
