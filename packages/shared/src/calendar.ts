import { TaskKind } from './enums';
import type { TaskView } from './schemas/task';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** "20261220T030000Z" */
const basicUtc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

/** Start and end in the form calendars use. An interview gets one hour. */
export function calendarSpan({
  kind,
  dueAt,
}: Pick<TaskView, 'kind' | 'dueAt'>): { start: string; end: string } | null {
  if (!dueAt) return null;
  const start = Date.parse(dueAt);
  return kind === TaskKind.TODO
    ? { start: basicUtc(start).slice(0, 8), end: basicUtc(start + DAY_MS).slice(0, 8) }
    : { start: basicUtc(start), end: basicUtc(start + HOUR_MS) };
}

export const calendarTitle = ({ title, job }: TaskView) => `${title} (${job.company})`;

/**
 * An iCalendar file, which Google Calendar, Apple Calendar and Outlook can all open or follow.
 * Tasks without a date are left out.
 */
export function calendarFile(tasks: TaskView[], now = new Date()): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JobPilot//EN',
    'X-WR-CALNAME:JobPilot',
    // How often a calendar that follows this file should look for changes. Google ignores it.
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
    ...tasks.flatMap((task) => eventLines(task, now)),
    'END:VCALENDAR',
    '',
  ]
    .map(foldLine)
    .join('\r\n');
}

function eventLines(task: TaskView, now: Date): string[] {
  const span = calendarSpan(task);
  if (!span) return [];
  const isInterview = task.kind === TaskKind.INTERVIEW;
  const date = isInterview ? '' : ';VALUE=DATE';
  return [
    'BEGIN:VEVENT',
    `UID:${task.id}@jobpilot`,
    `DTSTAMP:${basicUtc(now.getTime())}`,
    `DTSTART${date}:${span.start}`,
    `DTEND${date}:${span.end}`,
    `SUMMARY:${escapeText(calendarTitle(task))}`,
    `DESCRIPTION:${escapeText(task.job.title)}`,
    ...(isInterview
      ? [
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'DESCRIPTION:Interview in one hour',
          'TRIGGER:-PT1H',
          'END:VALARM',
        ]
      : []),
    'END:VEVENT',
  ];
}

const escapeText = (value: string) => value.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** The format allows 75 bytes per line; longer ones continue after a space. */
function foldLine(line: string): string {
  let result = '';
  let size = 0;
  for (const char of line) {
    const bytes = utf8Length(char.codePointAt(0) ?? 0);
    if (size + bytes > 75) {
      result += '\r\n ';
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
}

function utf8Length(codePoint: number): number {
  if (codePoint < 0x80) return 1;
  if (codePoint < 0x800) return 2;
  return codePoint < 0x10000 ? 3 : 4;
}

/** The private link a calendar app follows. The path is null while it is turned off. */
export interface CalendarFeedView {
  path: string | null;
}
