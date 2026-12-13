// e2e tests must not need a real database: Prisma connects lazily, so a placeholder URL is enough
// for routes that never query. Tests that do query (M3+) will run against a Postgres service in CI.
process.env.DATABASE_URL ??= 'postgresql://test:test@localhost:5432/jobpilot_test';
process.env.NODE_ENV = 'test';
