import { describe, expect, it } from 'vitest';
import { interviewAnswerSchema } from './interview';

describe('interviewAnswerSchema', () => {
  it('trims the answer and rejects one that is too short or too long', () => {
    const ok = ` ${'a'.repeat(20)} `;
    expect(interviewAnswerSchema.parse({ answer: ok }).answer).toHaveLength(20);
    for (const answer of ['', 'yes'.padEnd(40), 'a'.repeat(3001)]) {
      expect(interviewAnswerSchema.safeParse({ answer }).success).toBe(false);
    }
  });
});
