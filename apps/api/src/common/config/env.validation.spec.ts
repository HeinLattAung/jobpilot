import { validateEnv } from './env.validation';

const DB = 'postgresql://u:p@ep-x.neon.tech/jobpilot?sslmode=require';

const BASE = {
  DATABASE_URL: DB,
  JWT_ACCESS_SECRET: 'a'.repeat(32),
  JWT_REFRESH_SECRET: 'b'.repeat(32),
};

describe('validateEnv', () => {
  it('accepts a minimal config and applies defaults', () => {
    const env = validateEnv({ ...BASE });
    expect(env.PORT).toBe(4000);
    expect(env.WEB_ORIGIN).toBe('http://localhost:3000');
    expect(env.AI_PROVIDER).toBe('gemini');
    expect(env.GEMINI_MODEL).toBe('gemini-3.5-flash-lite');
  });

  it('coerces PORT from a string', () => {
    expect(validateEnv({ ...BASE, PORT: '8080' }).PORT).toBe(8080);
  });

  it('fails fast with a clear message when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL is required/);
  });

  it('treats an empty value as missing', () => {
    expect(() => validateEnv({ ...BASE, DATABASE_URL: '' })).toThrow(/DATABASE_URL is required/);
  });

  it('rejects a non-postgres DATABASE_URL', () => {
    expect(() => validateEnv({ ...BASE, DATABASE_URL: 'mysql://x' })).toThrow(
      /must start with postgresql/,
    );
  });

  it('rejects an unknown AI_PROVIDER', () => {
    expect(() => validateEnv({ ...BASE, AI_PROVIDER: 'openai' })).toThrow(/AI_PROVIDER/);
  });

  it('rejects the placeholder JWT secrets from .env.example', () => {
    expect(() => validateEnv({ ...BASE, JWT_ACCESS_SECRET: 'change-me' })).toThrow(
      /JWT_ACCESS_SECRET must be at least 32 characters/,
    );
  });

  it('rejects using one secret for both token types', () => {
    expect(() => validateEnv({ ...BASE, JWT_REFRESH_SECRET: BASE.JWT_ACCESS_SECRET })).toThrow(
      /must be different/,
    );
  });

  it('requires Redis and the AI key in production only', () => {
    const production = { ...BASE, NODE_ENV: 'production' };
    expect(() => validateEnv(production)).toThrow(/REDIS_URL[^]*GEMINI_API_KEY/);
    const complete = { ...production, REDIS_URL: 'rediss://host:6379', GEMINI_API_KEY: 'key' };
    expect(validateEnv(complete).NODE_ENV).toBe('production');
    expect(() => validateEnv({ ...BASE, REDIS_URL: 'https://host' })).toThrow('rediss://');
  });
});
