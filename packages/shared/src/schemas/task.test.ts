import { describe, expect, it } from 'vitest';
import { createTaskSchema } from './task';

describe('createTaskSchema', () => {
  const valid = (input: object) => createTaskSchema.safeParse(input).success;

  it('lets a to-do have no date, but not an interview', () => {
    expect(valid({ kind: 'TODO', title: 'Send portfolio', dueAt: null })).toBe(true);
    expect(valid({ kind: 'INTERVIEW', title: 'Video call', dueAt: null })).toBe(false);
    expect(valid({ kind: 'INTERVIEW', title: 'Video call', dueAt: '2026-12-20T03:00:00Z' })).toBe(
      true,
    );
  });

  it('needs a title and a real date', () => {
    expect(valid({ kind: 'TODO', title: '  ', dueAt: null })).toBe(false);
    expect(valid({ kind: 'TODO', title: 'Call', dueAt: 'tomorrow' })).toBe(false);
  });
});
