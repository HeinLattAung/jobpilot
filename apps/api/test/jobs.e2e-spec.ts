import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { FakeAnalyzer, InMemoryAnalysisRepository } from './fakes/analysis.fakes';
import { InMemoryCalendarFeedRepository } from './fakes/in-memory-calendar-feed.repository';
import { InMemoryJobRepository } from './fakes/in-memory-job.repository';
import { InMemoryResumeRepository } from './fakes/in-memory-resume.repository';
import { InMemoryAiUsageRepository, InMemoryInterviewRepository } from './fakes/interview.fakes';
import { InMemoryResumeReviewRepository, SUGGESTIONS } from './fakes/resume-review.fakes';
import { InMemoryTaskRepository } from './fakes/in-memory-task.repository';
import { InMemorySessionRepository } from './fakes/in-memory-session.repository';
import { InMemoryUserRepository } from './fakes/in-memory-user.repository';

const ada = { name: 'Ada', email: 'ada@example.com', password: 'password1' };
const job = {
  company: 'Acme',
  title: 'Full Stack Developer',
  description: 'We are looking for a developer who knows React and Node. '.repeat(3),
};

describe('Jobs (e2e)', () => {
  let app: NestExpressApplication;
  let token: string;

  const call = (method: 'get' | 'post' | 'patch' | 'delete', path: string, body?: object) =>
    request(app.getHttpServer())[method](path).set('Authorization', `Bearer ${token}`).send(body);

  beforeEach(async () => {
    const jobs = new InMemoryJobRepository();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('ISessionRepository')
      .useValue(new InMemorySessionRepository())
      .overrideProvider('IUserRepository')
      .useValue(new InMemoryUserRepository())
      .overrideProvider('IJobRepository')
      .useValue(jobs)
      .overrideProvider('IResumeRepository')
      .useValue(new InMemoryResumeRepository())
      .overrideProvider('IAnalysisRepository')
      .useValue(new InMemoryAnalysisRepository(jobs))
      .overrideProvider('IInterviewRepository')
      .useValue(new InMemoryInterviewRepository(jobs))
      .overrideProvider('IResumeReviewRepository')
      .useValue(new InMemoryResumeReviewRepository(jobs))
      .overrideProvider('ITaskRepository')
      .useValue(new InMemoryTaskRepository(jobs))
      .overrideProvider('ICalendarFeedRepository')
      .useValue(new InMemoryCalendarFeedRepository())
      .overrideProvider('IJobSources')
      .useValue([{ name: 'Jobicy', search: async () => [] }])
      .overrideProvider('IAiUsageRepository')
      .useValue(new InMemoryAiUsageRepository())
      .overrideProvider('IAiAnalyzer')
      .useValue(new FakeAnalyzer())
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
    await request(app.getHttpServer()).post('/auth/register').send(ada).expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: ada.email, password: ada.password })
      .expect(200);
    token = login.body.data.accessToken;
  });

  afterEach(() => app.close());

  it('create → get → edit → move → delete', async () => {
    const created = await call('post', '/jobs', { ...job, url: '', location: ' Bangkok ' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: 'Job added',
      data: { status: 'SAVED', url: null, location: 'Bangkok' },
    });
    const path = `/jobs/${created.body.data.id}`;

    const fetched = await call('get', path).expect(200);
    expect(fetched.body.data).toEqual(created.body.data);

    const edited = await call('patch', path, { notes: 'Call\nback', location: '' }).expect(200);
    expect(edited.body.data).toMatchObject({ notes: 'Call\nback', location: null });

    const moved = await call('patch', `${path}/move`, { status: 'APPLIED' }).expect(200);
    expect(moved.body.data).toMatchObject({ status: 'APPLIED', appliedAt: expect.any(String) });
    expect(moved.body.data.history).toHaveLength(2);

    await call('delete', path).expect(200);
    const gone = await call('get', path).expect(404);
    expect(gone.body).toEqual({ success: false, code: 'JOB_NOT_FOUND', message: 'Job not found' });
  });

  it('plans to-dos and interviews', async () => {
    const { body } = await call('post', '/jobs', job).expect(201);
    const path = `/jobs/${body.data.id}/tasks`;
    const dueAt = '2026-12-20T03:00:00.000Z';
    const added = await call('post', path, { kind: 'INTERVIEW', title: ' Call ', dueAt });
    expect(added.status).toBe(201);
    expect(added.body.data).toMatchObject({ title: 'Call', dueAt, job: { company: 'Acme' } });
    const task = `/tasks/${added.body.data.id}`;

    await call('patch', task, { done: true }).expect(200);
    expect((await call('get', '/tasks').expect(200)).body.data).toEqual([
      { ...added.body.data, done: true },
    ]);
    await call('patch', task, { dueAt: null }).expect(400);
    await call('patch', task, { title: null }).expect(400);
    await call('post', path, { kind: 'TODO', title: 'Call' }).expect(400);
    await call('post', path, { kind: 'TODO', title: 'Call', dueAt: '2026-02-30T00:00Z' }).expect(
      400,
    );
    await call('post', '/jobs/nope/tasks', { kind: 'TODO', title: 'Call', dueAt: null }).expect(
      404,
    );
    await call('delete', task).expect(200);
    await call('delete', task).expect(404);
  });

  it('serves the private calendar link without a login', async () => {
    const { path } = (await call('post', '/calendar-feed').expect(201)).body.data;
    const open = () => request(app.getHttpServer()).get(path);
    const file = await open().expect(200);
    expect(file.headers['content-type']).toContain('text/calendar');
    expect(file.text).toMatch(/^BEGIN:VCALENDAR\r\n/);
    await call('delete', '/calendar-feed').expect(200);
    await open().expect(404);
    await request(app.getHttpServer()).get('/calendar-feed').expect(401);
  });

  it('searches the job sites', async () => {
    const { body } = await call('get', '/job-search?q=react&country=TH').expect(200);
    expect(body.data).toEqual({ jobs: [], weakJobs: [], unavailable: [] });
    await call('get', '/job-search?q=a').expect(400);
    await call('get', '/job-search?q=react&country=Mars').expect(400);
  });

  it('lists, searches and filters', async () => {
    await call('post', '/jobs', job).expect(201);
    await call('post', '/jobs', { ...job, company: 'Beta', status: 'OFFER' }).expect(201);
    const companies = async (query: string) =>
      (await call('get', `/jobs${query}`).expect(200)).body.data.map(
        (j: { company: string }) => j.company,
      );
    expect(await companies('')).toHaveLength(2);
    expect(await companies('?q=beta')).toEqual(['Beta']);
    expect(await companies('?status=SAVED')).toEqual(['Acme']);
    expect(await companies('?q=')).toHaveLength(2);
    await call('get', '/jobs?status=NOPE').expect(400);
  });

  it('validates input', async () => {
    const { body } = await call('post', '/jobs', job).expect(201);
    const path = `/jobs/${body.data.id}`;
    const invalid: [Parameters<typeof call>[0], string, object][] = [
      ['post', '/jobs', { ...job, description: 'short' }],
      ['post', '/jobs', { ...job, company: '  ' }],
      ['post', '/jobs', { ...job, url: 'javascript:alert(1)' }],
      ['post', '/jobs', { ...job, status: 'NOPE' }],
      ['patch', path, { company: null }],
      ['patch', path, { title: '' }],
      ['patch', path, { status: 'OFFER' }],
      ['patch', path, { userId: 'someone-else' }],
      ['patch', `${path}/move`, {}],
      ['patch', `${path}/move`, { status: 'SAVED', afterId: 'unknown' }],
    ];
    for (const [method, url, payload] of invalid) {
      const res = await call(method, url, payload);
      expect([payload, res.status, res.body.code]).toEqual([payload, 400, 'VALIDATION_ERROR']);
    }
  });

  it('analyzes a new job and writes a cover letter', async () => {
    await call('post', '/resumes/text', { text: 'React developer. '.repeat(20) }).expect(201);
    const created = await call('post', '/jobs', job).expect(201);
    expect(created.body.data.analysis.status).toBe('PENDING');
    const path = `/jobs/${created.body.data.id}`;

    const analysis = await call('get', `${path}/analysis`).expect(200);
    expect(analysis.body.data).toMatchObject({ status: 'DONE', matchScore: 82 });

    await call('post', `${path}/cover-letter`, { tone: 'LOUD', length: 'SHORT' }).expect(400);
    const letter = await call('post', `${path}/cover-letter`, { tone: 'FORMAL', length: 'SHORT' });
    expect(letter.body.data).toEqual({ coverLetter: 'Letter for Acme' });
    const detail = await call('get', path).expect(200);
    expect(detail.body.data.analysis.coverLetter).toBe('Letter for Acme');

    for (let i = 0; i < 5; i++) await call('post', `${path}/analysis`).expect(202);
    const limited = await call('post', `${path}/analysis`).expect(429);
    expect(limited.body.code).toBe('RATE_LIMITED');
  });

  it('writes an email, and needs the message to answer one', async () => {
    const created = await call('post', '/jobs', job).expect(201);
    const path = `/jobs/${created.body.data.id}/email`;
    const input = { kind: 'REPLY', tone: 'FORMAL', notes: '' };
    const received = 'Can you come on Monday?';
    const noResume = await call('post', path, { ...input, received }).expect(400);
    expect(noResume.body.code).toBe('NO_ACTIVE_RESUME');
    await call('post', '/resumes/text', { text: 'React developer. '.repeat(20) }).expect(201);
    await call('post', path, input).expect(400);
    const { body } = await call('post', path, { ...input, received }).expect(200);
    expect(body.data).toEqual({ subject: 'REPLY for Acme', body: 'Dear hiring team' });
  });

  it('practices for an interview', async () => {
    await call('post', '/resumes/text', { text: 'React developer. '.repeat(20) }).expect(201);
    const created = await call('post', '/jobs', job).expect(201);
    const path = `/jobs/${created.body.data.id}/interview`;
    expect((await call('get', path).expect(200)).body.data).toEqual([]);

    const { body } = await call('post', path).expect(200);
    const answers = `${path}/${body.data[0].id}/answers`;
    await call('post', answers, { answer: ' short ' }).expect(400);
    const reviewed = await call('post', answers, { answer: 'I built a board with React.' });
    expect(reviewed.status).toBe(201);
    expect(reviewed.body.data.answers).toMatchObject([
      { answer: 'I built a board with React.', score: 7 },
    ]);
    const usage = await call('get', '/ai-usage').expect(200);
    expect(usage.body.data).toEqual({ used: 3, limit: 40 });
  });

  it('suggests resume changes', async () => {
    await call('post', '/resumes/text', { text: 'React developer. '.repeat(20) }).expect(201);
    const created = await call('post', '/jobs', job).expect(201);
    const path = `/jobs/${created.body.data.id}/resume-review`;
    expect((await call('get', path).expect(200)).body.data).toBeNull();
    const { body } = await call('post', path).expect(200);
    expect(body.data).toMatchObject({ suggestions: SUGGESTIONS, outdated: false });
  });

  it('asks for a resume before analyzing', async () => {
    const created = await call('post', '/jobs', job).expect(201);
    expect(created.body.data.analysis).toBeNull();
    const path = `/jobs/${created.body.data.id}/analysis`;
    expect((await call('get', path).expect(404)).body.code).toBe('ANALYSIS_NOT_FOUND');
    expect((await call('post', path).expect(400)).body.code).toBe('NO_ACTIVE_RESUME');
  });

  it('requires login', async () => {
    await request(app.getHttpServer()).get('/jobs').expect(401);
    await request(app.getHttpServer()).post('/jobs').send(job).expect(401);
  });
});
