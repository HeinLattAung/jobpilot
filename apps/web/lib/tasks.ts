import { calendarSpan, calendarTitle, TaskKind, type TaskView } from '@jobpilot/shared';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const pad = (value: number) => String(value).padStart(2, '0');

/** "2026-12-20" in the user's own time zone. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The day a task is shown on. A to-do is for a whole day, so it ignores time zones. */
export function taskDay({ kind, dueAt }: Pick<TaskView, 'kind' | 'dueAt'>): string | null {
  if (!dueAt) return null;
  return kind === TaskKind.TODO ? dueAt.slice(0, 10) : dayKey(new Date(dueAt));
}

/** What the API stores for the values of a date and a time field. */
export function toDueAt(kind: TaskKind, day: string, time: string): string | null {
  if (!day) return null;
  if (kind === TaskKind.TODO) return `${day}T00:00:00.000Z`;
  return time ? new Date(`${day}T${time}`).toISOString() : null;
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

export function formatDay(day: string): string {
  return new Date(`${day}T00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/** "Today", "Tomorrow, 10:00", "Sun, 20 Dec, 10:00" or "Yesterday". */
export function formatDue(task: TaskView, now = new Date()): string | null {
  const day = taskDay(task);
  if (!day || !task.dueAt) return null;
  const distance = daysBetween(dayKey(now), day);
  const near: Record<number, string> = { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' };
  const name = near[distance] ?? formatDay(day);
  return task.kind === TaskKind.INTERVIEW ? `${name}, ${formatTime(task.dueAt)}` : name;
}

/** A to-do is late after its day; an interview simply happened, so it never is. */
export function isOverdue(task: TaskView, now = new Date()): boolean {
  const day = taskDay(task);
  return !task.done && task.kind === TaskKind.TODO && day !== null && day < dayKey(now);
}

/** An interview stays on the list for an hour after it starts. */
export function isUpcomingInterview(task: TaskView, now = new Date()): boolean {
  return (
    task.kind === TaskKind.INTERVIEW &&
    !task.done &&
    task.dueAt !== null &&
    Date.parse(task.dueAt) > now.getTime() - HOUR_MS
  );
}

/** Days from today until the task: 0 is today and -1 yesterday. */
export function daysUntil(task: TaskView, now = new Date()): number | null {
  const day = taskDay(task);
  return day === null ? null : daysBetween(dayKey(now), day);
}

/** The weeks of a month, Monday first, filled up with the days around it. */
export function monthWeeks(year: number, month: number): string[][] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((offset + length) / 7);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, day) =>
      dayKey(new Date(year, month, 1 - offset + week * 7 + day)),
    ),
  );
}

export function googleCalendarUrl(task: TaskView): string | null {
  const span = calendarSpan(task);
  if (!span) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: calendarTitle(task),
    dates: `${span.start}/${span.end}`,
    details: task.job.title,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
