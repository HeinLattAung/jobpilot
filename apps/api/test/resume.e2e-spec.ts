import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { buildPdf } from './fakes/build-pdf';
import { InMemoryResumeRepository } from './fakes/in-memory-resume.repository';
import { InMemorySessionRepository } from './fakes/in-memory-session.repository';
import { InMemoryUserRepository } from './fakes/in-memory-user.repository';

const LINES = Array.from(
  { length: 8 },
  (_, i) => `Job ${i + 1}: built React (Next.js) and Node apps`,
);
const MB = 1024 * 1024;

/** Uses the real HTTP stack and PDF parser; only the database is replaced. */
describe('Resumes (e2e)', () => {
  let app: NestExpressApplication;

  const token = (userId: string) =>
    `Bearer ${new JwtService().sign({ sub: userId }, { secret: process.env.JWT_ACCESS_SECRET })}`;
  const upload = (file: Buffer, name = 'cv.pdf', field = 'file') =>
    request(app.getHttpServer())
      .post('/resumes/upload')
      .set('Authorization', token('u1'))
      .attach(field, file, name);
  const paste = (text: string) =>
    request(app.getHttpServer())
      .post('/resumes/text')
      .set('Authorization', token('u1'))
      .send({ text });
  const active = (userId = 'u1') =>
    request(app.getHttpServer()).get('/resumes/active').set('Authorization', token(userId));

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('ISessionRepository')
      .useValue(new InMemorySessionRepository())
      .overrideProvider('IUserRepository')
      .useValue(new InMemoryUserRepository())
      .overrideProvider('IResumeRepository')
      .useValue(new InMemoryResumeRepository())
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterEach(() => app.close());

  it('extracts the text of every page and makes it the active resume', async () => {
    const res = await upload(buildPdf([LINES, ['Second page: AWS']]), 'résumé.pdf').expect(201);
    expect(res.body).toMatchObject({ success: true, message: 'Resume uploaded' });
    expect(res.body.data.fileName).toBe('résumé.pdf');
    expect(res.body.data.text).toContain('Job 8: built React (Next.js) and Node apps');
    expect(res.body.data.text).toContain('Second page: AWS');
    expect(res.body.data.text).not.toContain('-- 1 of 2 --');

    const current = await active().expect(200);
    expect(current.body.data).toEqual(res.body.data);
  });

  it('rejects bad uploads with a clear 400', async () => {
    const cases: [request.Test, string, RegExp][] = [
      [upload(Buffer.from('hello')), 'INVALID_FILE', /Only PDF/],
      [upload(Buffer.from('%PDF-1.4 broken')), 'INVALID_FILE', /could not be opened/],
      [upload(Buffer.alloc(3 * MB)), 'INVALID_FILE', /2 MB or smaller/],
      [upload(buildPdf([LINES]), 'cv.pdf', 'wrong'), 'INVALID_FILE', /"file" field/],
      [upload(buildPdf([[]])), 'RESUME_TOO_SHORT', /try pasting it/],
    ];
    for (const [test, code, message] of cases) {
      const res = await test.expect(400);
      expect(res.body).toEqual({ success: false, code, message: expect.stringMatching(message) });
    }
    const empty = await request(app.getHttpServer())
      .post('/resumes/upload')
      .set('Authorization', token('u1'))
      .expect(400);
    expect(empty.body.code).toBe('INVALID_FILE');
  });

  it('accepts pasted text up to the limit, also in 3-byte scripts', async () => {
    await paste('က'.repeat(50_000)).expect(201);
    const tooLong = await paste('a'.repeat(50_001)).expect(400);
    expect(tooLong.body.code).toBe('VALIDATION_ERROR');
    const huge = await paste('a'.repeat(400_000)).expect(413);
    expect(huge.body).toMatchObject({ success: false, message: 'The request is too large' });
    const short = await paste('Too short').expect(400);
    expect(short.body.code).toBe('RESUME_TOO_SHORT');
  });

  it('requires login and never shows another user’s resume', async () => {
    await request(app.getHttpServer()).get('/resumes/active').expect(401);
    await request(app.getHttpServer()).post('/resumes/text').send({ text: 'x' }).expect(401);
    await paste(LINES.join('\n')).expect(201);
    const other = await active('u2').expect(404);
    expect(other.body.code).toBe('NO_ACTIVE_RESUME');
  });
});
