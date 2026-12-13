import { scoreLevel, type ScoreLevel } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SCORE_TEXT } from './score-styles';

/** Three quarters of a circle, open at the bottom like a cockpit dial. */
const ARC = 'M 24.64 95.36 A 50 50 0 1 1 95.36 95.36';
const TICKS = Array.from({ length: 11 }, (_, index) => -135 + index * 27);

const VERDICT: Record<ScoreLevel, { title: string; text: string }> = {
  success: { title: 'Strong match', text: 'Worth applying soon.' },
  warning: { title: 'Partial match', text: 'Look at the missing skills first.' },
  danger: { title: 'Weak match', text: 'Apply only if you really want it.' },
};

export function MatchScoreGauge({ score }: { score: number }) {
  const level = scoreLevel(score);
  return (
    <div className="flex items-center gap-5">
      <div
        role="img"
        aria-label={`Match score ${score} out of 100`}
        data-level={level}
        className="relative size-32 shrink-0"
      >
        <svg viewBox="0 0 120 120" fill="none" className="size-full" aria-hidden>
          {TICKS.map((angle) => (
            <path
              key={angle}
              d="M60 20v4"
              transform={`rotate(${angle} 60 60)`}
              className="stroke-muted-foreground/50"
              strokeWidth="1.5"
            />
          ))}
          <path d={ARC} strokeWidth="8" strokeLinecap="round" className="stroke-muted" />
          <path
            key={score}
            data-testid="gauge-fill"
            d={ARC}
            pathLength={100}
            strokeWidth="8"
            strokeLinecap={score > 0 ? 'round' : 'butt'}
            strokeDasharray={`${score} 100`}
            className={cn('animate-draw stroke-current', SCORE_TEXT[level])}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-4xl font-semibold tracking-tight">
          {score}
        </span>
      </div>
      <div>
        <p className="text-lg font-semibold">{VERDICT[level].title}</p>
        <p className="text-muted-foreground text-sm text-pretty">{VERDICT[level].text}</p>
      </div>
    </div>
  );
}
