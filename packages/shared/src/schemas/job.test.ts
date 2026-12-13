import { describe, expect, it } from 'vitest';
import { createJobSchema, updateJobSchema } from './job';

const job = { company: ' Acme ', title: 'Developer', description: 'd'.repeat(100) };

describe('createJobSchema', () => {
  it('trims text and turns empty optional inputs into null', () => {
    expect(createJobSchema.parse({ ...job, url: '', location: ' ', salary: '45k' })).toEqual({
      ...job,
      company: 'Acme',
      url: null,
      location: null,
      salary: '45k',
    });
  });

  it('rejects short descriptions and unsafe links', () => {
    const valid = (extra: object) => createJobSchema.safeParse({ ...job, ...extra }).success;
    expect(valid({ url: 'https://example.com/jobs/1' })).toBe(true);
    expect(valid({ url: 'javascript:alert(1)' })).toBe(false);
    expect(valid({ description: 'too short' })).toBe(false);
  });
});

describe('updateJobSchema', () => {
  it('accepts any subset of fields but cannot clear required ones', () => {
    expect(updateJobSchema.parse({ notes: 'Call back' })).toEqual({ notes: 'Call back' });
    expect(updateJobSchema.safeParse({ company: null }).success).toBe(false);
  });
});
