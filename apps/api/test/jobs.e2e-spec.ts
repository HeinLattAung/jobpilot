import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { InMemoryJobRepository } from './fakes/in-memory-job.repository';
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
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('IUserRepository')
      .useValue(new InMemoryUserRepository())
      .overrideProvider('IJobRepository')
      .useValue(new InMemoryJobRepository())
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

  it('requires login', async () => {
    await request(app.getHttpServer()).get('/jobs').expect(401);
    await request(app.getHttpServer()).post('/jobs').send(job).expect(401);
  });
});
