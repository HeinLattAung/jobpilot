import { makeQuota } from '../../../../test/fakes/interview.fakes';

describe('AiQuotaService', () => {
  afterEach(() => jest.useRealTimers());

  it('gives each user their own limit, and the demo another one', async () => {
    const quota = await makeQuota({ limit: 1, demoLimit: 2 });
    await quota.spend('u1');
    await expect(quota.spend('u1')).rejects.toMatchObject({ code: 'AI_LIMIT_REACHED' });
    await quota.spend('u2');
    await quota.spend('demo');
    await expect(quota.get('demo')).resolves.toEqual({ used: 1, limit: 2 });
  });

  it('starts again the next day', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-14T23:59:00Z') });
    const quota = await makeQuota({ limit: 1 });
    await quota.spend('u1');
    jest.setSystemTime(new Date('2026-12-15T00:01:00Z'));
    await expect(quota.get('u1')).resolves.toEqual({ used: 0, limit: 1 });
    await quota.spend('u1');
  });

  it('asks to log in again when the account was deleted', async () => {
    await expect((await makeQuota()).spend('gone')).rejects.toMatchObject({ status: 401 });
  });
});
