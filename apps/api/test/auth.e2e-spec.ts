import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/config/app.setup';
import { InMemorySessionRepository } from './fakes/in-memory-session.repository';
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
      .overrideProvider('ISessionRepository')
      .useValue(new InMemorySessionRepository())
      .overrideProvider('IUserRepository')
      .useValue(users)
      .overrideProvider('IDemoContent')
      .useValue({ resetIfOlderThan: async () => undefined })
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
    const third = await post('/auth/refresh', { refreshToken: second.refreshToken }).expect(200);
    // Real bcrypt and JWTs: an old token must stop matching even though all share a prefix.
    await post('/auth/refresh', { refreshToken: first.refreshToken }).expect(401);

    await post('/auth/logout').set('Authorization', `Bearer ${second.accessToken}`).expect(200);
    await post('/auth/refresh', { refreshToken: third.body.data.refreshToken }).expect(401);
  });

  it('keeps a phone and a laptop logged in, and logs out one at a time', async () => {
    const { email, password } = ada;
    const { body: signUp } = await post('/auth/register', ada).expect(201);
    const { body: logIn } = await post('/auth/login', { email, password }).expect(200);
    const refresh = (refreshToken: string) => post('/auth/refresh', { refreshToken });

    const laptop = (await refresh(signUp.data.refreshToken).expect(200)).body.data;
    const phone = (await refresh(logIn.data.refreshToken).expect(200)).body.data;
    await post('/auth/logout').set('Authorization', `Bearer ${phone.accessToken}`).expect(200);
    await refresh(phone.refreshToken).expect(401);
    await refresh(laptop.refreshToken).expect(200);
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

  it('lets many visitors use the demo account, but not change it', async () => {
    await users.create({ name: 'Demo', email: 'd@example.com', passwordHash: 'x', isDemo: true });
    const first = await post('/auth/demo').expect(200);
    await post('/auth/demo').expect(200);
    const { refreshToken, accessToken } = first.body.data;
    await post('/auth/refresh', { refreshToken }).expect(200);

    const server = request(app.getHttpServer());
    const bearer = `Bearer ${accessToken}`;
    await server.delete('/auth/me').set('Authorization', bearer).expect(403);
    await server.patch('/auth/me').set('Authorization', bearer).send({ name: 'X' }).expect(403);
    const paste = await server
      .post('/resumes/text')
      .set('Authorization', bearer)
      .send({ text: 'x' });
    expect(paste.body.code).toBe('FORBIDDEN');
  });

  it('changes the name and deletes the account', async () => {
    const { body } = await post('/auth/register', ada).expect(201);
    const bearer = `Bearer ${body.data.accessToken}`;
    const server = request(app.getHttpServer());
    const renamed = await server
      .patch('/auth/me')
      .set('Authorization', bearer)
      .send({ name: ' Ada King ' })
      .expect(200);
    expect(renamed.body.data.name).toBe('Ada King');
    await server.delete('/auth/me').set('Authorization', bearer).expect(200);
    await server.get('/auth/me').set('Authorization', bearer).expect(401);
    await post('/auth/login', { email: ada.email, password: ada.password }).expect(401);
  });

  it.each([
    ['/auth/login', 400],
    ['/auth/register', 400],
    ['/auth/demo', 404],
  ])('limits %s to 10 attempts per minute', async (path, status) => {
    for (let i = 0; i < 10; i++) await post(path, { email: 'x' }).expect(status);
    const res = await post(path, { email: 'x' }).expect(429);
    expect(res.body).toMatchObject({ success: false, code: 'RATE_LIMITED' });
  });

  it('keeps people logged in when they open many pages in a minute', async () => {
    const { body } = await post('/auth/register', ada).expect(201);
    let { refreshToken } = body.data;
    for (let page = 0; page < 30; page++) {
      const res = await post('/auth/refresh', { refreshToken }).expect(200);
      refreshToken = res.body.data.refreshToken;
    }
  });
});
