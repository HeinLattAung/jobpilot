import { InMemoryCalendarFeedRepository } from '../../../../../test/fakes/in-memory-calendar-feed.repository';
import { InMemoryJobRepository } from '../../../../../test/fakes/in-memory-job.repository';
import { InMemoryTaskRepository } from '../../../../../test/fakes/in-memory-task.repository';
import { GetCalendarFeedUseCase } from './get-calendar-feed.use-case';
import { ReadCalendarFeedUseCase } from './read-calendar-feed.use-case';
import { SetCalendarFeedUseCase } from './set-calendar-feed.use-case';

async function setup() {
  const jobs = new InMemoryJobRepository();
  const tasks = new InMemoryTaskRepository(jobs);
  const feeds = new InMemoryCalendarFeedRepository();
  const dueAt = new Date('2026-12-20T03:00:00Z');
  for (const userId of ['u1', 'u2']) {
    const job = await jobs.create({
      userId,
      company: `Company of ${userId}`,
      title: 'Dev',
      description: 'd',
      url: null,
      location: null,
      salary: null,
      status: 'SAVED',
      appliedAt: null,
    });
    await tasks.create(job.id, { kind: 'INTERVIEW', title: 'Call', dueAt });
    const done = await tasks.create(job.id, { kind: 'TODO', title: 'Finished', dueAt });
    await tasks.update(userId, done.id, { done: true });
  }
  return {
    get: new GetCalendarFeedUseCase(feeds),
    set: new SetCalendarFeedUseCase(feeds),
    read: new ReadCalendarFeedUseCase(feeds, tasks),
  };
}

const tokenOf = (path: string | null) => /^\/calendar\/(.{32})\.ics$/.exec(path ?? '')?.[1] ?? '';

describe('calendar feed use cases', () => {
  it('is off until the user turns it on, and then only has their open plans', async () => {
    const { get, set, read } = await setup();
    expect(await get.execute('u1')).toEqual({ path: null });
    const { path } = await set.execute('u1', true);
    expect(await get.execute('u1')).toEqual({ path });
    const file = await read.execute(tokenOf(path));
    expect(file).toContain('Call (Company of u1)');
    expect(file).not.toContain('u2');
    expect(file).not.toContain('Finished');
  });

  it('stops an old link after a new one is made or the feed is turned off', async () => {
    const { set, read } = await setup();
    const first = tokenOf((await set.execute('u1', true)).path);
    const second = tokenOf((await set.execute('u1', true)).path);
    expect(second).not.toBe(first);
    await expect(read.execute(first)).rejects.toMatchObject({ status: 404 });
    expect(await set.execute('u1', false)).toEqual({ path: null });
    await expect(read.execute(second)).rejects.toMatchObject({ status: 404 });
  });
});
