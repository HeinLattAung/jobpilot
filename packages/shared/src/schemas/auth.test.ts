import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth';

describe('auth schemas', () => {
  it('normalises name and email', () => {
    expect(
      registerSchema.parse({ name: ' Ada ', email: ' Ada@Example.COM ', password: 'password1' }),
    ).toEqual({ name: 'Ada', email: 'ada@example.com', password: 'password1' });
  });

  it('rejects short passwords, blank names and bad emails', () => {
    const base = { name: 'Ada', email: 'ada@example.com', password: 'password1' };
    expect(registerSchema.safeParse({ ...base, password: 'short' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, name: '  ' }).success).toBe(false);
    expect(loginSchema.safeParse({ ...base, email: 'nope' }).success).toBe(false);
  });
});
