import { z } from 'zod';

const jwtSecret = (name: string) =>
  z
    .string({ error: `${name} is required (generate one with: openssl rand -base64 48)` })
    .min(32, `${name} must be at least 32 characters (generate one with: openssl rand -base64 48)`);

/**
 * API environment, validated once at startup so a bad config fails fast with a clear message.
 * Values needed by later milestones (Redis, AI) are optional until those features land.
 */
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
    DATABASE_URL: z
      .string({ error: 'DATABASE_URL is required (your Neon Postgres connection string)' })
      .min(1, 'DATABASE_URL is required (your Neon Postgres connection string)')
      .refine((v) => /^postgres(ql)?:\/\//.test(v), 'DATABASE_URL must start with postgresql://'),
    REDIS_URL: z.string().optional(),
    JWT_ACCESS_SECRET: jwtSecret('JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: jwtSecret('JWT_REFRESH_SECRET'),
    AI_PROVIDER: z.enum(['gemini', 'groq']).default('gemini'),
    GEMINI_API_KEY: z.string().optional(),
    GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
    GROQ_API_KEY: z.string().optional(),
    GROQ_MODEL: z.string().default('llama-3.3-70b-versatile'),
  })
  .refine((env) => env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET, {
    path: ['JWT_REFRESH_SECRET'],
    message: 'JWT_REFRESH_SECRET must be different from JWT_ACCESS_SECRET',
  });

export type Env = z.infer<typeof envSchema>;

/** Used as `ConfigModule.forRoot({ validate })`. Empty strings count as "not set". */
export function validateEnv(raw: Record<string, unknown>): Env {
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== ''));
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(
      `Invalid environment configuration:\n${lines.join('\n')}\n` +
        'Copy .env.example to apps/api/.env and fill in the values.',
    );
  }
  return result.data;
}
