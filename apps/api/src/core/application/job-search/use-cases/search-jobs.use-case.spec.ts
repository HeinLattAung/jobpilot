import { Logger } from '@nestjs/common';
import type { FoundJob, JobSource } from '@jobpilot/shared';
import { SearchJobsUseCase } from './search-jobs.use-case';

const job = (id: string, changes: Partial<FoundJob> = {}): FoundJob => ({
  id,
  source: 'Jobicy',
  title: 'React Developer',
  company: id,
  location: 'Remote',
  salary: null,
  url: `https://example.com/${id}`,
  postedAt: '2026-12-01T00:00:00.000Z',
  description: 'd',
  ...changes,
});
const source = (name: JobSource, jobs: FoundJob[] | Error) => ({
  name,
  search: async () => {
    if (jobs instanceof Error) throw jobs;
    return jobs;
  },
});

describe('SearchJobsUseCase', () => {
  beforeEach(() => void jest.spyOn(Logger.prototype, 'warn').mockImplementation());
  afterEach(() => jest.restoreAllMocks());

  it('puts the best titles first, then the newest, without repeats', async () => {
    const search = new SearchJobsUseCase([
      source('Himalayas', [
        job('other', { title: 'Sales Lead' }),
        job('old', { postedAt: '2026-11-01T00:00:00.000Z' }),
        job('undated', { postedAt: null }),
      ]),
      source('Jobicy', [job('new'), job('copy', { company: 'NEW' })]),
    ]);
    const { jobs, unavailable } = await search.execute('react developer');
    expect(jobs.map(({ id }) => id)).toEqual(['new', 'old', 'undated', 'other']);
    expect(unavailable).toEqual([]);
  });

  it('goes on without a site that is down', async () => {
    const down = source('Arbeitnow', new Error('down'));
    const search = new SearchJobsUseCase([source('Jobicy', [job('a')]), down]);
    expect(await search.execute('react')).toMatchObject({
      jobs: [{ id: 'a' }],
      unavailable: ['Arbeitnow'],
    });
    await expect(new SearchJobsUseCase([down]).execute('react')).rejects.toMatchObject({
      code: 'JOB_SEARCH_UNAVAILABLE',
      status: 503,
    });
  });
});
