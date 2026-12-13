import { z } from 'zod';

const jwtSecret = (name: string) =>
  z
    .string({ error: `${name} is required (generate one with: openssl rand -base64 48)` })
    .min(32, `${name} must be at least 32 characters (generate one with: openssl rand -base64 48)`);

/**
 * API environment, validated once at startup so a bad config fails fast with a clear message.
 * Locally, Redis and the AI key are optional: without Redis, analyses run inside the API process;
 * without an AI key, they fail with a clear message. Production needs both.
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
    REDIS_URL: z
      .string()
      .regex(/^rediss?:\/\//, 'REDIS_URL must start with rediss:// (not the https REST URL)')
      .optional(),
    JWT_ACCESS_SECRET: jwtSecret('JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: jwtSecret('JWT_REFRESH_SECRET'),
    AI_PROVIDER: z.enum(['gemini', 'groq']).default('gemini'),
    GEMINI_API_KEY: z.string().optional(),
    GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
    GROQ_API_KEY: z.string().optional(),
    GROQ_MODEL: z.string().default('openai/gpt-oss-120b'),
    /** AI requests per user and day. All demo visitors share one, larger limit. */
    AI_DAILY_LIMIT: z.coerce.number().int().positive().default(40),
    AI_DEMO_DAILY_LIMIT: z.coerce.number().int().positive().default(80),
  })
  .refine((env) => env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET, {
    path: ['JWT_REFRESH_SECRET'],
    message: 'JWT_REFRESH_SECRET must be different from JWT_ACCESS_SECRET',
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return;
    const aiKey = env.AI_PROVIDER === 'groq' ? 'GROQ_API_KEY' : 'GEMINI_API_KEY';
    for (const key of ['REDIS_URL', aiKey] as const) {
      if (!env[key]) {
        ctx.addIssue({ code: 'custom', path: [key], message: `${key} is required in production` });
      }
    }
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
