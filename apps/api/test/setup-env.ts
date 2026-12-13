// Set unconditionally (process.env wins over apps/api/.env), so tests can never reach the real
// database. Prisma connects lazily, and tests that need data use the in-memory fakes.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/jobpilot_test';
process.env.JWT_ACCESS_SECRET = 'test-only-access-secret-0123456789abcdef';
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-0123456789abcdef';
// Empty: analyses run in the API process, and no AI provider can be called.
process.env.REDIS_URL = '';
process.env.AI_PROVIDER = 'gemini';
process.env.GEMINI_API_KEY = '';
process.env.GROQ_API_KEY = '';
