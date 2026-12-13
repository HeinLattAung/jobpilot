import { describe, expect, it } from 'vitest';
import { calendarFile } from './calendar';
import type { TaskView } from './schemas/task';

const now = new Date('2026-12-19T05:00:00Z');
const todo: TaskView = {
  id: 't1',
  kind: 'TODO',
  title: 'Send portfolio',
  dueAt: '2026-12-20T00:00:00.000Z',
  done: false,
  job: { id: 'job-1', company: 'Acme', title: 'Developer' },
};
const interview: TaskView = {
  ...todo,
  id: 't2',
  kind: 'INTERVIEW',
  title: 'Call, round 1',
  dueAt: '2026-12-20T03:00:00.000Z',
};

describe('calendarFile', () => {
  it('writes an interview of one hour with a reminder', () => {
    const file = calendarFile([interview], now);
    expect(file).toContain('DTSTART:20261220T030000Z\r\nDTEND:20261220T040000Z');
    expect(file).toContain('SUMMARY:Call\\, round 1 (Acme)');
    expect(file).toContain('TRIGGER:-PT1H');
  });

  it('writes a to-do as a whole day, and keeps lines short', () => {
    const file = calendarFile([{ ...todo, title: 'é'.repeat(100) }], now);
    expect(file).toContain('DTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221');
    const bytes = (line: string) => new TextEncoder().encode(line).length;
    expect(Math.max(...file.split('\r\n').map(bytes))).toBeLessThanOrEqual(75);
  });

  it('holds many tasks and leaves out those without a date', () => {
    const file = calendarFile([todo, interview, { ...todo, id: 't3', dueAt: null }], now);
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(file.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});
