import { JobStatus, type JobCard } from '@jobpilot/shared';

const DAY_MS = 86_400_000;
export const FOLLOW_UP_DAYS = 7;

export const STATUS_LABELS: Record<JobStatus, string> = {
  SAVED: 'Saved',
  APPLIED: 'Applied',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
};

export function daysSince(iso: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY_MS));
}

/** Compact age for cards: "today", "3d", "5w". */
export function shortAge(iso: string, now = Date.now()): string {
  const days = daysSince(iso, now);
  if (days === 0) return 'today';
  return days < 14 ? `${days}d` : `${Math.floor(days / 7)}w`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

/** Days without an update when an application needs a follow-up, otherwise null (SPEC US-8). */
export function followUpDays(
  job: { status: JobStatus; appliedAt: string | null },
  now = Date.now(),
): number | null {
  if (job.status !== JobStatus.APPLIED || !job.appliedAt) return null;
  const age = now - new Date(job.appliedAt).getTime();
  return age > FOLLOW_UP_DAYS * DAY_MS ? daysSince(job.appliedAt, now) : null;
}

export type ScoreLevel = 'success' | 'warning' | 'danger';

export function scoreLevel(score: number): ScoreLevel {
  if (score >= 75) return 'success';
  return score >= 50 ? 'warning' : 'danger';
}

export function isStrongMatch({ analysis }: Pick<JobCard, 'analysis'>): boolean {
  return (
    analysis?.status === 'DONE' &&
    analysis.matchScore !== null &&
    scoreLevel(analysis.matchScore) === 'success'
  );
}

/** "4 Dec", for places where the year is clear. */
export function formatDayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
