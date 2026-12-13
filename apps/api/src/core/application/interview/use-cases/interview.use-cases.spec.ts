import { Logger } from '@nestjs/common';
import { FakeAnalyzer, InMemoryAnalysisRepository } from '../../../../../test/fakes/analysis.fakes';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { InMemoryResumeRepository } from '../../../../../test/fakes/in-memory-resume.repository';
import {
  FEEDBACK,
  InMemoryInterviewRepository,
  makeQuota,
  QUESTIONS,
} from '../../../../../test/fakes/interview.fakes';
import { AiError } from '../../../domain/errors/ai.error';
import { AnswerQuestionUseCase } from './answer-question.use-case';
import { GetInterviewUseCase } from './get-interview.use-case';
import { WriteQuestionsUseCase } from './write-questions.use-case';

const answer = 'I built a Kanban board with React.';

async function setup({ resume = true, limit = 100 } = {}) {
  const jobs = new InMemoryJobRepository();
  const analyses = new InMemoryAnalysisRepository(jobs);
  const interviews = new InMemoryInterviewRepository(jobs);
  const resumes = new InMemoryResumeRepository();
  const ai = new FakeAnalyzer();
  const quota = await makeQuota({ limit });
  if (resume) await resumes.createActive({ userId: 'u1', fileName: null, text: 'my resume' });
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
    interviews,
    jobId,
    get: new GetInterviewUseCase(analyses, interviews),
    write: new WriteQuestionsUseCase(analyses, interviews, resumes, ai, quota),
    reply: new AnswerQuestionUseCase(analyses, interviews, resumes, ai, quota),
  };
}

beforeAll(() => Logger.overrideLogger(false));

describe('interview practice', () => {
  it('starts empty, writes questions and replaces them the next time', async () => {
    const { get, write, jobId } = await setup();
    await expect(get.execute('u1', jobId)).resolves.toEqual([]);
    const first = await write.execute('u1', jobId);
    expect(first.map((q) => q.question)).toEqual(QUESTIONS.map((q) => q.text));
    const second = await write.execute('u1', jobId);
    expect(second[0]?.id).not.toBe(first[0]?.id);
    await expect(get.execute('u1', jobId)).resolves.toEqual(second);
  });

  it('reviews an answer with the resume and keeps every attempt, newest first', async () => {
    const { write, reply, get, ai, jobId } = await setup();
    const [question] = await write.execute('u1', jobId);
    await reply.execute('u1', jobId, question!.id, { answer: 'My first try' });
    const updated = await reply.execute('u1', jobId, question!.id, { answer });
    expect(updated.answers).toMatchObject([{ answer, ...FEEDBACK }, { answer: 'My first try' }]);
    expect(ai.reviewed.at(-1)).toMatchObject({
      question: QUESTIONS[0]!.text,
      answer,
      resumeText: 'my resume',
      previous: { answer: 'My first try', score: 7 },
    });
    expect((await get.execute('u1', jobId))[0]).toEqual(updated);
  });

  it('needs a resume', async () => {
    const { write, jobId } = await setup({ resume: false });
    await expect(write.execute('u1', jobId)).rejects.toMatchObject({ code: 'NO_ACTIVE_RESUME' });
  });

  it("treats another user's job and unknown questions as not found", async () => {
    const { get, write, reply, jobId } = await setup();
    const [question] = await write.execute('u1', jobId);
    const notFound = { code: 'JOB_NOT_FOUND', status: 404 };
    await expect(get.execute('u2', jobId)).rejects.toMatchObject(notFound);
    await expect(write.execute('u2', jobId)).rejects.toMatchObject(notFound);
    await expect(reply.execute('u2', jobId, question!.id, { answer })).rejects.toMatchObject(
      notFound,
    );
    await expect(reply.execute('u1', jobId, 'nope', { answer })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('reports questions that were replaced while the AI was reading', async () => {
    const { write, reply, interviews, jobId } = await setup();
    const [question] = await write.execute('u1', jobId);
    jest.spyOn(interviews, 'addAnswer').mockResolvedValue(null);
    await expect(reply.execute('u1', jobId, question!.id, { answer })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('stops at the daily limit and does not count failed AI calls', async () => {
    const { write, quota, ai, jobId } = await setup({ limit: 1 });
    ai.errors = [new AiError('UNAVAILABLE', 'Down')];
    await expect(write.execute('u1', jobId)).rejects.toMatchObject({ code: 'AI_UNAVAILABLE' });
    await expect(quota.get('u1')).resolves.toEqual({ used: 0, limit: 1 });
    await write.execute('u1', jobId);
    await expect(write.execute('u1', jobId)).rejects.toMatchObject({
      code: 'AI_LIMIT_REACHED',
      status: 429,
    });
  });
});
