import type { TaskView } from '@jobpilot/shared';
import { describe, expect, it } from 'vitest';
import { nextSteps } from '@/lib/next-steps';
import {
  dayKey,
  formatDue,
  googleCalendarUrl,
  isOverdue,
  monthWeeks,
  taskDay,
  toDueAt,
} from '@/lib/tasks';
import { makeJob } from './job-factory';

const makeTask = (changes: Partial<TaskView> = {}): TaskView => ({
  id: 't1',
  kind: 'TODO',
  title: 'Send portfolio',
  dueAt: '2026-12-20T00:00:00.000Z',
  done: false,
  job: { id: 'job-1', company: 'Acme', title: 'Developer' },
  ...changes,
});
const interview = makeTask({
  kind: 'INTERVIEW',
  title: 'Call, round 1',
  dueAt: '2026-12-20T03:00:00.000Z',
});
const now = new Date(2026, 11, 19, 12);

describe('task dates', () => {
  it('keeps a to-do on its day and an interview at its moment', () => {
    expect(toDueAt('TODO', '2026-12-20', '')).toBe('2026-12-20T00:00:00.000Z');
    expect(taskDay(makeTask())).toBe('2026-12-20');
    const dueAt = toDueAt('INTERVIEW', '2026-12-20', '23:30');
    expect(taskDay(makeTask({ kind: 'INTERVIEW', dueAt }))).toBe('2026-12-20');
    expect(toDueAt('INTERVIEW', '2026-12-20', '')).toBeNull();
  });

  it('names near days and spots late to-dos', () => {
    expect(formatDue(makeTask(), now)).toBe('Tomorrow');
    expect(formatDue(makeTask({ dueAt: '2026-12-25T00:00:00.000Z' }), now)).toMatch(
      /^Fri,? 25 Dec$/,
    );
    expect(isOverdue(makeTask(), now)).toBe(false);
    expect(isOverdue(makeTask({ dueAt: '2026-12-18T00:00:00.000Z' }), now)).toBe(true);
    expect(isOverdue(makeTask({ dueAt: '2026-12-18T00:00:00.000Z', done: true }), now)).toBe(false);
  });

  it('fills whole weeks from Monday', () => {
    const weeks = monthWeeks(2026, 1);
    expect(weeks[0]?.[0]).toBe('2026-01-26');
    expect(weeks.at(-1)?.at(-1)).toBe('2026-03-01');
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});

describe('calendar export', () => {
  it('links to Google Calendar', () => {
    const url = new URL(googleCalendarUrl(interview) ?? '');
    expect(url.searchParams.get('dates')).toBe('20261220T030000Z/20261220T040000Z');
  });
});

describe('nextSteps with plans', () => {
  it('shows planned interviews and to-dos that are due, without repeating the job', () => {
    const inDays = (days: number) => `${dayKey(new Date(Date.now() + days * 86_400_000))}`;
    const steps = nextSteps([makeJob({ status: 'INTERVIEW' })], true, [
      makeTask({ id: 'late', title: 'Late', dueAt: `${inDays(-3)}T00:00:00.000Z` }),
      makeTask({ id: 'far', title: 'Far', dueAt: `${inDays(5)}T00:00:00.000Z` }),
      makeTask({ id: 'open', title: 'No date', dueAt: null }),
      makeTask({
        id: 'call',
        kind: 'INTERVIEW',
        dueAt: new Date(Date.now() + 86_400_000).toISOString(),
      }),
    ]);
    expect(steps.map(({ id }) => id)).toEqual(['call', 'late']);
    expect(steps[1]?.detail).toBe('Acme, late');
  });
});
