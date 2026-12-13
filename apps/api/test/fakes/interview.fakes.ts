import { ConfigService } from '@nestjs/config';
import type { AnswerFeedback } from '@jobpilot/shared';
import type { Env } from '../../src/common/config/env.validation';
import { AiQuotaService } from '../../src/core/application/ai-quota/ai-quota.service';
import type {
  InterviewAnswer,
  InterviewQuestion,
  NewQuestion,
} from '../../src/core/domain/entities/interview';
import type { IAiUsageRepository } from '../../src/core/domain/repositories/ai-usage.repository';
import type { IInterviewRepository } from '../../src/core/domain/repositories/interview.repository';
import { InMemoryUserRepository } from './in-memory-user.repository';
import type { InMemoryJobRepository } from './in-memory-job.repository';

export const QUESTIONS: NewQuestion[] = [
  { kind: 'EXPERIENCE', text: 'What did you build with React?' },
  { kind: 'TECHNICAL', text: 'What is a database index?' },
  { kind: 'GAP', text: 'How would you learn Go?' },
];

export const FEEDBACK: AnswerFeedback = {
  score: 7,
  strength: 'Clear.',
  improve: 'Add a result.',
  example: 'I built a board.',
};

export class InMemoryAiUsageRepository implements IAiUsageRepository {
  private readonly counts = new Map<string, number>();

  async take(userId: string, day: Date, limit: number): Promise<boolean> {
    const used = await this.count(userId, day);
    if (used >= limit) return false;
    this.counts.set(this.key(userId, day), used + 1);
    return true;
  }

  async giveBack(userId: string, day: Date): Promise<void> {
    this.counts.set(this.key(userId, day), Math.max(0, (await this.count(userId, day)) - 1));
  }

  async count(userId: string, day: Date): Promise<number> {
    return this.counts.get(this.key(userId, day)) ?? 0;
  }

  private key(userId: string, day: Date): string {
    return `${userId} ${day.toISOString()}`;
  }
}

/** A quota for the normal users u1 and u2 and the demo user "demo". */
export async function makeQuota({ limit = 100, demoLimit = 100 } = {}) {
  const users = new InMemoryUserRepository();
  for (const id of ['u1', 'u2', 'demo']) {
    const email = `${id}@example.com`;
    await users.create({ id, name: id, email, passwordHash: 'x', isDemo: id === 'demo' });
  }
  const config = new ConfigService<Env, true>({
    AI_DAILY_LIMIT: limit,
    AI_DEMO_DAILY_LIMIT: demoLimit,
  });
  return new AiQuotaService(new InMemoryAiUsageRepository(), users, config);
}

export class InMemoryInterviewRepository implements IInterviewRepository {
  private readonly questions = new Map<string, InterviewQuestion[]>();
  private nextId = 1;

  constructor(private readonly jobs: InMemoryJobRepository) {}

  async list(userId: string, jobId: string): Promise<InterviewQuestion[]> {
    const owned = await this.jobs.findById(userId, jobId);
    return owned ? (this.questions.get(jobId) ?? []) : [];
  }

  async find(userId: string, jobId: string, id: string): Promise<InterviewQuestion | null> {
    const question = (await this.list(userId, jobId)).find((q) => q.id === id);
    return question ? { ...question, answers: [...question.answers] } : null;
  }

  async replace(jobId: string, questions: NewQuestion[]): Promise<InterviewQuestion[]> {
    const created = questions.map((q) => ({ ...q, id: `q-${this.nextId++}`, answers: [] }));
    this.questions.set(jobId, created);
    return created;
  }

  async addAnswer(
    questionId: string,
    text: string,
    feedback: AnswerFeedback,
  ): Promise<InterviewAnswer | null> {
    const question = [...this.questions.values()].flat().find((q) => q.id === questionId);
    if (!question) return null;
    const answer = { id: `a-${this.nextId++}`, text, ...feedback, createdAt: new Date() };
    question.answers.unshift(answer);
    return answer;
  }
}
