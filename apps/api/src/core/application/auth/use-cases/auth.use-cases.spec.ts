import { FakeHasher, FakeTokenService } from '../../../../../test/fakes/auth.fakes';
import { InMemorySessionRepository } from '../../../../../test/fakes/in-memory-session.repository';
import { InMemoryUserRepository } from '../../../../../test/fakes/in-memory-user.repository';
import { SessionService } from '../services/session.service';
import { DemoLoginUseCase } from './demo-login.use-case';
import { GetMeUseCase } from './get-me.use-case';
import { LoginUseCase } from './login.use-case';
import { LogoutUseCase } from './logout.use-case';
import { RefreshUseCase } from './refresh.use-case';
import { RegisterUseCase } from './register.use-case';

const ada = { name: 'Ada', email: 'ada@example.com', password: 'password1' };

function setup() {
  const users = new InMemoryUserRepository();
  const hasher = new FakeHasher();
  const stored = new InMemorySessionRepository();
  const sessions = new SessionService(users, stored, new FakeTokenService());
  const content = { resetIfOlderThan: jest.fn().mockResolvedValue(undefined) };
  return {
    users,
    stored,
    content,
    register: new RegisterUseCase(users, hasher, sessions),
    login: new LoginUseCase(users, hasher, sessions),
    demo: new DemoLoginUseCase(users, content, sessions),
    refresh: new RefreshUseCase(sessions),
    logout: new LogoutUseCase(sessions),
    getMe: new GetMeUseCase(users),
  };
}

describe('RegisterUseCase', () => {
  it('creates the user, hashes the password and returns a session without hashes', async () => {
    const { register, users, stored } = setup();
    const session = await register.execute(ada);

    expect(session.user).toEqual({
      id: 'user-1',
      email: ada.email,
      name: ada.name,
      isDemo: false,
    });
    expect(session.accessToken).toBeTruthy();
    expect(users.users.get('user-1')?.passwordHash).toBe('hashed:password1');
    expect(JSON.stringify([...stored.sessions.values()])).not.toContain(session.refreshToken);
  });

  it('rejects a duplicate email with EMAIL_TAKEN', async () => {
    const { register } = setup();
    await register.execute(ada);
    await expect(register.execute(ada)).rejects.toMatchObject({ code: 'EMAIL_TAKEN', status: 409 });
  });
});

describe('LoginUseCase', () => {
  it('logs in with the right password', async () => {
    const { register, login } = setup();
    await register.execute(ada);
    await expect(login.execute(ada)).resolves.toMatchObject({ user: { email: ada.email } });
  });

  it('keeps the sessions of other devices and clears up the ones nobody can use', async () => {
    const { register, login, stored } = setup();
    await register.execute(ada);
    await login.execute(ada);
    expect(stored.sessions.size).toBe(2);
    const [oldest] = stored.sessions.values();
    oldest!.rotatedAt = new Date(Date.now() - 9 * 24 * 60 * 60_000);
    await login.execute(ada);
    expect(stored.sessions.size).toBe(2);
    expect(stored.sessions.has(oldest!.id)).toBe(false);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    const { register, login } = setup();
    await register.execute(ada);
    const expected = {
      code: 'INVALID_CREDENTIALS',
      status: 401,
      message: 'Email or password is incorrect',
    };
    await expect(login.execute({ ...ada, password: 'wrong' })).rejects.toMatchObject(expected);
    await expect(login.execute({ ...ada, email: 'no@example.com' })).rejects.toMatchObject(
      expected,
    );
  });
});

describe('DemoLoginUseCase', () => {
  it('logs in to the seeded demo user', async () => {
    const { demo, users, content } = setup();
    await users.create({ name: 'Demo', email: 'd@example.com', passwordHash: 'x', isDemo: true });
    await expect(demo.execute()).resolves.toMatchObject({ user: { isDemo: true } });
    const [before] = content.resetIfOlderThan.mock.calls[0] as [Date];
    expect((Date.now() - before.getTime()) / 3_600_000).toBeCloseTo(2);
  });

  it('returns NOT_FOUND when the demo user is not seeded', async () => {
    await expect(setup().demo.execute()).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
  });
});

describe('RefreshUseCase', () => {
  const unauthorized = { code: 'UNAUTHORIZED', status: 401 };

  it('rotates the token: the new one works, older ones do not', async () => {
    const { register, refresh } = setup();
    const first = await register.execute(ada);
    const second = await refresh.execute(first.refreshToken);
    const third = await refresh.execute(second.refreshToken);

    expect(new Set([first, second, third].map((s) => s.refreshToken)).size).toBe(3);
    await expect(refresh.execute(first.refreshToken)).rejects.toMatchObject(unauthorized);
    await expect(refresh.execute(third.refreshToken)).resolves.toBeDefined();
  });

  it('accepts the previous token for a minute, in case the new one never arrived', async () => {
    jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
    const { register, refresh } = setup();
    const { refreshToken } = await register.execute(ada);
    await refresh.execute(refreshToken);
    jest.advanceTimersByTime(40_000);
    const retried = await refresh.execute(refreshToken);
    jest.advanceTimersByTime(40_000);
    // Reusing it did not extend the minute.
    await expect(refresh.execute(refreshToken)).rejects.toMatchObject(unauthorized);
    await expect(refresh.execute(retried.refreshToken)).resolves.toBeDefined();
    jest.useRealTimers();
  });

  it('gives simultaneous refreshes the same session, so neither ends the other', async () => {
    const { register, refresh } = setup();
    const { refreshToken } = await register.execute(ada);
    const results = await Promise.all([
      refresh.execute(refreshToken),
      refresh.execute(refreshToken),
    ]);
    expect(results[0].refreshToken).toBe(results[1].refreshToken);
    await expect(refresh.execute(results[0].refreshToken)).resolves.toBeDefined();
  });

  it('rejects invalid tokens and tokens of deleted users', async () => {
    const { register, refresh, users } = setup();
    const { refreshToken } = await register.execute(ada);
    await expect(refresh.execute('garbage')).rejects.toMatchObject(unauthorized);
    users.users.clear();
    await expect(refresh.execute(refreshToken)).rejects.toMatchObject(unauthorized);
  });
});

describe('LogoutUseCase', () => {
  it('stops the refresh token from working, on this device only', async () => {
    const { register, login, logout, refresh, stored } = setup();
    const session = await register.execute(ada);
    const [sessionId] = stored.sessions.keys();
    const other = await login.execute(ada);
    const next = await refresh.execute(session.refreshToken);
    await logout.execute(sessionId);
    await expect(refresh.execute(other.refreshToken)).resolves.toBeDefined();
    // The previous token is still inside its minute, but must stop working too.
    await expect(refresh.execute(session.refreshToken)).rejects.toMatchObject({ status: 401 });
    await expect(refresh.execute(next.refreshToken)).rejects.toMatchObject({ status: 401 });
  });
});

describe('GetMeUseCase', () => {
  it('returns the public profile', async () => {
    const { register, getMe } = setup();
    const { user } = await register.execute(ada);
    await expect(getMe.execute(user.id)).resolves.toEqual(user);
  });

  it('returns 401 when the account no longer exists', async () => {
    await expect(setup().getMe.execute('gone')).rejects.toMatchObject({ status: 401 });
  });
});
