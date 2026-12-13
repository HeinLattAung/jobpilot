import type { ScoreLevel } from '@/lib/format';

export const SCORE_TEXT: Record<ScoreLevel, string> = {
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-destructive',
};

/** A tint with normal text colour, which stays readable in both themes. */
export const SCORE_BADGE: Record<ScoreLevel, string> = {
  success: 'bg-success/15',
  warning: 'bg-warning/20',
  danger: 'bg-destructive/15',
};
