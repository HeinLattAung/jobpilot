import { describe, expect, it } from 'vitest';
import { JOB_STATUSES, JobStatus } from './enums';
import { healthResponseSchema } from './health';

describe('shared', () => {
  it('lists board columns in order', () => {
    expect(JOB_STATUSES).toEqual(['SAVED', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED']);
    expect(JobStatus.APPLIED).toBe('APPLIED');
  });

  it('validates the health response', () => {
    expect(healthResponseSchema.safeParse({ ok: true }).success).toBe(true);
    expect(healthResponseSchema.safeParse({ ok: false }).success).toBe(false);
  });
});
