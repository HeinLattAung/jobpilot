import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api-client';
import { authStore } from '@/lib/auth-store';

const user = { id: 'u1', name: 'Ada', email: 'ada@example.com', isDemo: false };
const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const success = (data: unknown) => reply(200, { success: true, message: 'OK', data });
const unauthorized = () =>
  reply(401, { success: false, code: 'UNAUTHORIZED', message: 'Unauthorized' });

/** A server on which only the access token `fresh` is valid and each refresh token works once. */
function mockServer({ refreshWorks = true } = {}) {
  const refreshes: string[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    if (String(input).endsWith('/auth/refresh')) {
      const { refreshToken } = JSON.parse(String(init?.body)) as { refreshToken: string };
      refreshes.push(refreshToken);
      if (!refreshWorks || refreshToken !== 'refresh-1' || refreshes.length > 1) {
        return unauthorized();
      }
      return success({ user, accessToken: 'fresh', refreshToken: 'refresh-2' });
    }
    const { Authorization } = init?.headers as Record<string, string>;
    return Authorization === 'Bearer fresh' ? success('data') : unauthorized();
  });
  return refreshes;
}

describe('api', () => {
  beforeEach(() => {
    authStore.setSession({ user, accessToken: 'expired', refreshToken: 'refresh-1' });
  });

  it('refreshes once when several requests find an expired token', async () => {
    const refreshes = mockServer();
    await expect(Promise.all([api('/a'), api('/b'), api('/c')])).resolves.toEqual([
      'data',
      'data',
      'data',
    ]);
    expect(refreshes).toEqual(['refresh-1']);
    expect(authStore.getRefreshToken()).toBe('refresh-2');
  });

  it('logs out when the session is over', async () => {
    mockServer({ refreshWorks: false });
    await expect(api('/a')).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
    expect(authStore.getState().status).toBe('guest');
    expect(authStore.getRefreshToken()).toBeNull();
  });

  it('stays logged out when a refresh finishes after logging out', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (!String(input).endsWith('/auth/refresh')) return unauthorized();
      authStore.clear();
      return success({ user, accessToken: 'fresh', refreshToken: 'refresh-2' });
    });
    await expect(api('/a')).rejects.toMatchObject({ status: 401 });
    expect(authStore.getState().status).toBe('guest');
    expect(authStore.getRefreshToken()).toBeNull();
  });

  it('keeps the session when the server cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api('/a')).rejects.toMatchObject({ code: 'NETWORK' });
    expect(authStore.getRefreshToken()).toBe('refresh-1');
  });
});
