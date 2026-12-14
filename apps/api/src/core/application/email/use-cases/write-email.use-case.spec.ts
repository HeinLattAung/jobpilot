import { Logger } from '@nestjs/common';
import { FakeAnalyzer, InMemoryAnalysisRepository } from '../../../../../test/fakes/analysis.fakes';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { InMemoryResumeRepository } from '../../../../../test/fakes/in-memory-resume.repository';
import { makeQuota } from '../../../../../test/fakes/interview.fakes';
import { AiError } from '../../../domain/errors/ai.error';
import { WriteEmailUseCase } from './write-email.use-case';

const input = { kind: 'FOLLOW_UP', tone: 'FORMAL', notes: 'Ask for news' } as const;

async function setup({ resume = true, limit = 100, daysAgo = null as number | null } = {}) {
  const jobs = new InMemoryJobRepository();
  const resumes = new InMemoryResumeRepository();
  const ai = new FakeAnalyzer();
  if (resume) await resumes.createActive({ userId: 'u1', fileName: null, text: 'my resume' });
  const { id: jobId } = await jobs.create({
    userId: 'u1',
    company: 'Acme',
    title: 'Dev',
    description: 'the job',
    url: null,
    location: null,
    salary: null,
    status: 'APPLIED',
    appliedAt: daysAgo === null ? null : new Date(Date.now() - (daysAgo + 0.5) * 86_400_000),
  });
  const analyses = new InMemoryAnalysisRepository(jobs);
  return {
    ai,
    jobId,
    write: new WriteEmailUseCase(analyses, resumes, ai, await makeQuota({ limit })),
  };
}

beforeAll(() => Logger.overrideLogger(false));

describe('WriteEmailUseCase', () => {
  it('writes from the job, the resume and the notes', async () => {
    const { write, ai, jobId } = await setup({ daysAgo: 9 });
    await expect(write.execute('u1', jobId, input)).resolves.toEqual({
      subject: 'FOLLOW_UP for Acme',
      body: 'Dear hiring team',
    });
    expect(ai.emails[0]).toMatchObject({
      ...input,
      resumeText: 'my resume',
      jobTitle: 'Dev',
      applicantName: 'Ada',
      daysSinceApplied: 9,
    });
  });

  it('knows when there is no application date', async () => {
    const { write, ai, jobId } = await setup();
    await write.execute('u1', jobId, input);
    expect(ai.emails[0]?.daysSinceApplied).toBeNull();
  });

  it('needs a resume and the own job', async () => {
    const { write, jobId } = await setup({ resume: false });
    await expect(write.execute('u1', jobId, input)).rejects.toMatchObject({
      code: 'NO_ACTIVE_RESUME',
    });
    await expect(write.execute('u2', jobId, input)).rejects.toMatchObject({
      code: 'JOB_NOT_FOUND',
    });
  });

  it('counts for the daily limit, but not when the AI fails', async () => {
    const { write, ai, jobId } = await setup({ limit: 1 });
    ai.errors = [new AiError('UNAVAILABLE', 'down')];
    await expect(write.execute('u1', jobId, input)).rejects.toThrow();
    await write.execute('u1', jobId, input);
    await expect(write.execute('u1', jobId, input)).rejects.toMatchObject({
      code: 'AI_LIMIT_REACHED',
    });
  });
});
