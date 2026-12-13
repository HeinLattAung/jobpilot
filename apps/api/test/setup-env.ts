// Set unconditionally (process.env wins over apps/api/.env), so tests can never reach the real
// database. Prisma connects lazily, and tests that need data use the in-memory fakes.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/jobpilot_test';
process.env.JWT_ACCESS_SECRET = 'test-only-access-secret-0123456789abcdef';
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-0123456789abcdef';
