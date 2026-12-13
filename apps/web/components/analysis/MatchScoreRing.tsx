import { scoreLevel } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SCORE_TEXT } from './score-styles';

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

export function MatchScoreRing({ score }: { score: number }) {
  const level = scoreLevel(score);
  return (
    <div
      role="img"
      aria-label={`Match score ${score} out of 100`}
      data-level={level}
      className="relative size-36 shrink-0"
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={RADIUS} strokeWidth="9" className="stroke-muted fill-none" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          strokeWidth="9"
          strokeLinecap={score > 0 ? 'round' : 'butt'}
          strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
          className={cn('fill-none stroke-current', SCORE_TEXT[level])}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight">{score}%</span>
        <span className="text-muted-foreground text-xs">match score</span>
      </div>
    </div>
  );
}
