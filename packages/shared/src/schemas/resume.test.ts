import { describe, expect, it } from 'vitest';
import { RESUME_MAX_CHARS, RESUME_MIN_CHARS, resumeTextSchema } from './resume';

const valid = (text: string) => resumeTextSchema.safeParse({ text }).success;

describe('resumeTextSchema', () => {
  it('enforces the length limits', () => {
    expect(valid('a'.repeat(RESUME_MIN_CHARS - 1))).toBe(false);
    expect(valid('a'.repeat(RESUME_MIN_CHARS))).toBe(true);
    expect(valid('a'.repeat(RESUME_MAX_CHARS + 1))).toBe(false);
  });

  it('does not count blank space as content', () => {
    expect(valid(`Ada${' \n'.repeat(500)}Lovelace`)).toBe(false);
  });
});
