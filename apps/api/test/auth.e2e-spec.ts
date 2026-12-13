import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { InMemoryUserRepository } from './fakes/in-memory-user.repository';

const ada = { name: 'Ada', email: 'ada@example.com', password: 'password1' };

/** Uses the real HTTP stack, bcrypt and JWTs; only the database is replaced. */
describe('Auth (e2e)', () => {
  let app: NestExpressApplication;
  let users: InMemoryUserRepository;

  const post = (path: string, body: object = {}) =>
    request(app.getHttpServer()).post(path).send(body);
  const me = (token: string) =>
    request(app.getHttpServer()).get('/auth/me').set('Authorization', `Bearer ${token}`);

  // A fresh app per test also resets the rate-limit counters.
  beforeEach(async () => {
    users = new InMemoryUserRepository();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('IUserRepository')
      .useValue(users)
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterEach(() => app.close());

  it('register → me → refresh → logout', async () => {
    const registered = await post('/auth/register', ada).expect(201);
    expect(registered.body).toMatchObject({ success: true, message: 'Account created' });
    expect(JSON.stringify(registered.body)).not.toMatch(/hash/i);
    const first = registered.body.data;

    const profile = await me(first.accessToken).expect(200);
    expect(profile.body.data).toEqual(first.user);

    const refreshed = await post('/auth/refresh', { refreshToken: first.refreshToken }).expect(200);
    const second = refreshed.body.data;
    // Real bcrypt and JWTs: the used token must stop matching even though both share a prefix.
    await post('/auth/refresh', { refreshToken: first.refreshToken }).expect(401);

    await post('/auth/logout').set('Authorization', `Bearer ${second.accessToken}`).expect(200);
    await post('/auth/refresh', { refreshToken: second.refreshToken }).expect(401);
  });

  it('treats emails as case-insensitive', async () => {
    await post('/auth/register', { ...ada, email: ' ADA@Example.com ' }).expect(201);
    const duplicate = await post('/auth/register', ada).expect(409);
    expect(duplicate.body).toMatchObject({ success: false, code: 'EMAIL_TAKEN' });
    await post('/auth/login', { email: 'Ada@example.com', password: ada.password }).expect(200);
  });

  it('rejects a wrong password with INVALID_CREDENTIALS', async () => {
    await post('/auth/register', ada).expect(201);
    const res = await post('/auth/login', { email: ada.email, password: 'nope' }).expect(401);
    expect(res.body).toMatchObject({ success: false, code: 'INVALID_CREDENTIALS' });
  });

  it('validates input, and callers cannot make themselves the demo user', async () => {
    const short = await post('/auth/register', { ...ada, password: 'short' }).expect(400);
    expect(short.body.code).toBe('VALIDATION_ERROR');
    await post('/auth/register', { ...ada, name: '   ' }).expect(400);
    await post('/auth/register', { ...ada, isDemo: true }).expect(400);
  });

  it('protects private routes from missing, wrong and expired tokens', async () => {
    const { body } = await post('/auth/register', ada).expect(201);
    const missing = await request(app.getHttpServer()).get('/auth/me').expect(401);
    expect(missing.body).toMatchObject({ success: false, code: 'UNAUTHORIZED' });
    await me('garbage').expect(401);
    // A refresh token is not an access token, and the other way round.
    await me(body.data.refreshToken).expect(401);
    await post('/auth/refresh', { refreshToken: body.data.accessToken }).expect(401);

    const expired = new JwtService().sign(
      { sub: body.data.user.id },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: -1 },
    );
    await me(expired).expect(401);
  });

  it('logs in to the demo account once it exists', async () => {
    await post('/auth/demo').expect(404);
    await users.create({ name: 'Demo', email: 'd@example.com', passwordHash: 'x', isDemo: true });
    const res = await post('/auth/demo').expect(200);
    expect(res.body.data.user.isDemo).toBe(true);
  });

  it('limits login attempts to 10 per minute', async () => {
    for (let i = 0; i < 10; i++) await post('/auth/login', { email: 'x' }).expect(400);
    const res = await post('/auth/login', { email: 'x' }).expect(429);
    expect(res.body).toMatchObject({ success: false, code: 'RATE_LIMITED' });
  });
});
