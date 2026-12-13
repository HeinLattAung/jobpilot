import { validateEnv } from './env.validation';

const DB = 'postgresql://u:p@ep-x.neon.tech/jobpilot?sslmode=require';

describe('validateEnv', () => {
  it('accepts a minimal config and applies defaults', () => {
    const env = validateEnv({ DATABASE_URL: DB });
    expect(env.PORT).toBe(4000);
    expect(env.WEB_ORIGIN).toBe('http://localhost:3000');
    expect(env.AI_PROVIDER).toBe('gemini');
    expect(env.GEMINI_MODEL).toBe('gemini-2.5-flash');
  });

  it('coerces PORT from a string', () => {
    expect(validateEnv({ DATABASE_URL: DB, PORT: '8080' }).PORT).toBe(8080);
  });

  it('fails fast with a clear message when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL is required/);
  });

  it('treats an empty value as missing', () => {
    expect(() => validateEnv({ DATABASE_URL: '' })).toThrow(/DATABASE_URL is required/);
  });

  it('rejects a non-postgres DATABASE_URL', () => {
    expect(() => validateEnv({ DATABASE_URL: 'mysql://x' })).toThrow(/must start with postgresql/);
  });

  it('rejects an unknown AI_PROVIDER', () => {
    expect(() => validateEnv({ DATABASE_URL: DB, AI_PROVIDER: 'openai' })).toThrow(/AI_PROVIDER/);
  });
});
