import { Logger } from '@nestjs/common';
import {
  ANALYSIS_RESULT,
  FakeAnalyzer,
  FakeQueue,
  InMemoryAnalysisRepository,
} from '../../../../../test/fakes/analysis.fakes';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { makeQuota } from '../../../../../test/fakes/interview.fakes';
import { InMemoryResumeRepository } from '../../../../../test/fakes/in-memory-resume.repository';
import { AiError } from '../../../domain/errors/ai.error';
import { GenerateCoverLetterUseCase } from './generate-cover-letter.use-case';
import { GetAnalysisUseCase } from './get-analysis.use-case';
import { ProcessAnalysisUseCase } from './process-analysis.use-case';
import { RequestAnalysisUseCase } from './request-analysis.use-case';

const options = { tone: 'FORMAL', length: 'MEDIUM' } as const;

async function setup({ resume = true } = {}) {
  const jobs = new InMemoryJobRepository();
  const resumes = new InMemoryResumeRepository();
  const analyses = new InMemoryAnalysisRepository(jobs);
  const queue = new FakeQueue();
  const ai = new FakeAnalyzer();
  const quota = await makeQuota();
  if (resume) await resumes.createActive({ userId: 'u1', fileName: null, text: 'my resume' });
  const job = await jobs.create({
    userId: 'u1',
    company: 'Acme',
    title: 'Dev',
    description: 'the job',
    url: null,
    location: null,
    salary: null,
    status: 'SAVED',
    appliedAt: null,
  });
  return {
    queue,
    ai,
    quota,
    analyses,
    jobId: job.id,
    request: new RequestAnalysisUseCase(analyses, resumes, queue, quota),
    process: new ProcessAnalysisUseCase(analyses, resumes, ai, quota),
    get: new GetAnalysisUseCase(analyses),
    letter: new GenerateCoverLetterUseCase(analyses, resumes, ai, quota),
  };
}

beforeAll(() => Logger.overrideLogger(false));

describe('RequestAnalysisUseCase', () => {
  it('creates a PENDING analysis and queues it', async () => {
    const { request, queue, jobId } = await setup();
    const analysis = await request.execute('u1', jobId);
    expect(analysis.status).toBe('PENDING');
    expect(queue.enqueued).toEqual([analysis.id]);
  });

  it('needs an active resume', async () => {
    const { request, queue, jobId } = await setup({ resume: false });
    await expect(request.execute('u1', jobId)).rejects.toMatchObject({ code: 'NO_ACTIVE_RESUME' });
    expect(queue.enqueued).toEqual([]);
  });

  it('saves a retryable failure when the queue is down', async () => {
    const { request, queue, get, quota, jobId } = await setup();
    queue.error = new Error('redis down');
    await expect(request.execute('u1', jobId)).resolves.toMatchObject({ status: 'FAILED' });
    await expect(get.execute('u1', jobId)).resolves.toMatchObject({ status: 'FAILED' });
    await expect(quota.get('u1')).resolves.toMatchObject({ used: 0 });
  });

  it('keeps the earlier result while analyzing again', async () => {
    const { request, process, jobId } = await setup();
    const { id } = await request.execute('u1', jobId);
    await process.execute(id, false);
    await expect(request.execute('u1', jobId)).resolves.toMatchObject({
      status: 'PENDING',
      matchScore: 82,
    });
  });
});

describe('ProcessAnalysisUseCase', () => {
  const started = async () => {
    const context = await setup();
    const { id } = await context.request.execute('u1', context.jobId);
    return { ...context, id, view: () => context.get.execute('u1', context.jobId) };
  };

  it('analyzes the active resume and saves the result', async () => {
    const { process, ai, id, view, quota } = await started();
    await process.execute(id, false);
    expect(ai.analyzed).toEqual([{ resumeText: 'my resume', jobDescription: 'the job' }]);
    await expect(view()).resolves.toMatchObject({ status: 'DONE', ...ANALYSIS_RESULT });
    await expect(quota.get('u1')).resolves.toMatchObject({ used: 1 });
  });

  it('throws so the queue retries, then saves the failure on the last attempt', async () => {
    const { process, ai, id, view, analyses, quota } = await started();
    const busy = () => new AiError('RATE_LIMITED', 'Busy');
    ai.errors = [busy(), busy()];
    await expect(process.execute(id, false)).rejects.toThrow('Busy');
    await expect(view()).resolves.toMatchObject({ status: 'PROCESSING', error: null });
    await process.execute(id, true);
    await expect(view()).resolves.toMatchObject({ status: 'FAILED', error: 'Busy' });
    expect(analyses.attempts).toBe(2);
    await expect(quota.get('u1')).resolves.toMatchObject({ used: 0 });
  });

  it('does not retry a rejected request', async () => {
    const { process, ai, id, view } = await started();
    ai.errors = [new AiError('REJECTED', 'Refused')];
    await process.execute(id, false);
    await expect(view()).resolves.toMatchObject({ status: 'FAILED', error: 'Refused' });
  });

  it('never shows internal errors to the user', async () => {
    const { process, ai, id, view } = await started();
    ai.errors = [new Error('connect ECONNREFUSED 10.0.0.1')];
    await process.execute(id, true);
    await expect(view()).resolves.toMatchObject({ error: 'The analysis failed' });
  });

  it('ignores an analysis whose job was deleted', async () => {
    const { process } = await setup();
    await expect(process.execute('gone', false)).resolves.toBeUndefined();
  });
});

describe('GenerateCoverLetterUseCase', () => {
  it('passes the options on and saves the letter', async () => {
    const { request, letter, ai, get, jobId } = await setup();
    await request.execute('u1', jobId);
    await expect(letter.execute('u1', jobId, options)).resolves.toEqual({
      coverLetter: 'Letter for Acme',
    });
    expect(ai.letters[0]).toMatchObject({
      ...options,
      resumeText: 'my resume',
      applicantName: 'Ada',
    });
    await expect(get.execute('u1', jobId)).resolves.toMatchObject({
      coverLetter: 'Letter for Acme',
      coverLetterTone: 'FORMAL',
      coverLetterLength: 'MEDIUM',
    });
  });

  it('needs a resume and an analysis', async () => {
    const noResume = await setup({ resume: false });
    await expect(noResume.letter.execute('u1', noResume.jobId, options)).rejects.toMatchObject({
      code: 'NO_ACTIVE_RESUME',
    });
    const { letter, jobId } = await setup();
    await expect(letter.execute('u1', jobId, options)).rejects.toMatchObject({
      code: 'ANALYSIS_NOT_FOUND',
    });
  });

  it.each([
    ['RATE_LIMITED', 'RATE_LIMITED', 429],
    ['UNAVAILABLE', 'AI_UNAVAILABLE', 503],
  ] as const)('maps the AI error %s to %s', async (reason, code, status) => {
    const { request, letter, ai, jobId } = await setup();
    await request.execute('u1', jobId);
    ai.errors = [new AiError(reason, 'Try later')];
    await expect(letter.execute('u1', jobId, options)).rejects.toMatchObject({ code, status });
  });
});

it("treats another user's job as not found", async () => {
  const { request, get, letter, jobId } = await setup();
  const notFound = { code: 'JOB_NOT_FOUND', status: 404 };
  await expect(request.execute('u2', jobId)).rejects.toMatchObject(notFound);
  await expect(get.execute('u2', jobId)).rejects.toMatchObject(notFound);
  await expect(letter.execute('u2', jobId, options)).rejects.toMatchObject(notFound);
});
