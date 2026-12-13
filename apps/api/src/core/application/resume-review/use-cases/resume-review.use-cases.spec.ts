import { Logger } from '@nestjs/common';
import { FakeAnalyzer, InMemoryAnalysisRepository } from '../../../../../test/fakes/analysis.fakes';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { InMemoryResumeRepository } from '../../../../../test/fakes/in-memory-resume.repository';
import { makeQuota } from '../../../../../test/fakes/interview.fakes';
import {
  InMemoryResumeReviewRepository,
  SUGGESTIONS,
} from '../../../../../test/fakes/resume-review.fakes';
import { AiError } from '../../../domain/errors/ai.error';
import { GetResumeReviewUseCase } from './get-resume-review.use-case';
import { ReviewResumeUseCase } from './review-resume.use-case';

async function setup() {
  const jobs = new InMemoryJobRepository();
  const analyses = new InMemoryAnalysisRepository(jobs);
  const reviews = new InMemoryResumeReviewRepository(jobs);
  const resumes = new InMemoryResumeRepository();
  const ai = new FakeAnalyzer();
  const quota = await makeQuota();
  const { id: jobId } = await jobs.create({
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
    ai,
    quota,
    jobId,
    addResume: () => resumes.createActive({ userId: 'u1', fileName: null, text: 'my resume' }),
    get: new GetResumeReviewUseCase(analyses, reviews, resumes),
    review: new ReviewResumeUseCase(analyses, reviews, resumes, ai, quota),
  };
}

beforeAll(() => Logger.overrideLogger(false));

describe('resume review', () => {
  it('saves suggestions and marks them outdated after a new resume', async () => {
    const { get, review, addResume, jobId } = await setup();
    await addResume();
    await expect(get.execute('u1', jobId)).resolves.toBeNull();
    const written = await review.execute('u1', jobId);
    expect(written).toMatchObject({ suggestions: SUGGESTIONS, outdated: false });
    await expect(get.execute('u1', jobId)).resolves.toEqual(written);
    await addResume();
    await expect(get.execute('u1', jobId)).resolves.toMatchObject({ outdated: true });
  });

  it('needs a resume', async () => {
    const { review, jobId } = await setup();
    await expect(review.execute('u1', jobId)).rejects.toMatchObject({ code: 'NO_ACTIVE_RESUME' });
  });

  it("treats another user's job as not found", async () => {
    const { get, review, jobId } = await setup();
    const notFound = { code: 'JOB_NOT_FOUND', status: 404 };
    await expect(get.execute('u2', jobId)).rejects.toMatchObject(notFound);
    await expect(review.execute('u2', jobId)).rejects.toMatchObject(notFound);
  });

  it('counts as one AI request, unless the AI fails', async () => {
    const { review, addResume, ai, quota, jobId } = await setup();
    await addResume();
    ai.errors = [new AiError('UNAVAILABLE', 'Down')];
    await expect(review.execute('u1', jobId)).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    await expect(quota.get('u1')).resolves.toMatchObject({ used: 0 });
    await review.execute('u1', jobId);
    await expect(quota.get('u1')).resolves.toMatchObject({ used: 1 });
  });
});
