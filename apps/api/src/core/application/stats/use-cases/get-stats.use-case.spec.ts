import type { JobFacts } from '../../../domain/repositories/stats.repository';
import { GetStatsUseCase } from './get-stats.use-case';

// A Wednesday; its week starts on Monday 14 December 2026.
const NOW = new Date('2026-12-16T12:00:00Z');
const job = (facts: Partial<JobFacts> = {}): JobFacts => ({
  status: 'SAVED',
  appliedAt: null,
  reached: [],
  missingSkills: [],
  ...facts,
});
const stats = (jobs: JobFacts[], tzOffset = 0) =>
  new GetStatsUseCase({ jobFacts: async () => jobs }).execute('u1', tzOffset, NOW);

describe('GetStatsUseCase', () => {
  it('handles a user without jobs', async () => {
    const result = await stats([]);
    expect(result).toMatchObject({ totalJobs: 0, interviewRate: null, topMissingSkills: [] });
    expect(result.weekly).toHaveLength(8);
    expect(result.weekly[0]).toEqual({ weekStart: '2026-10-26', count: 0 });
    expect(result.weekly[7]).toEqual({ weekStart: '2026-12-14', count: 0 });
  });

  it('counts applications per week and leaves out older ones', async () => {
    const applied = (date: string) => job({ status: 'APPLIED', appliedAt: new Date(date) });
    const result = await stats([
      applied('2026-12-14T00:00:00Z'),
      applied('2026-12-13T23:59:00Z'),
      applied('2026-01-01T00:00:00Z'),
    ]);
    expect(result.appliedThisWeek).toBe(1);
    expect(result.weekly.map((w) => w.count)).toEqual([0, 0, 0, 0, 0, 0, 1, 1]);
  });

  it("starts the week on the user's own Monday", async () => {
    // 20:00 on Sunday in UTC is 03:00 on Monday in Bangkok.
    const jobs = [job({ status: 'APPLIED', appliedAt: new Date('2026-12-13T20:00:00Z') })];
    expect((await stats(jobs)).appliedThisWeek).toBe(0);
    expect((await stats(jobs, -420)).appliedThisWeek).toBe(1);
  });

  it('counts every job that ever reached an interview, and stays at 100% or less', async () => {
    const appliedAt = new Date('2026-12-01T00:00:00Z');
    const jobs = [
      job({ status: 'APPLIED', appliedAt }),
      job({ status: 'REJECTED', appliedAt, reached: ['APPLIED', 'INTERVIEW', 'REJECTED'] }),
      job({ status: 'REJECTED', appliedAt, reached: ['APPLIED', 'REJECTED'] }),
      job({ status: 'INTERVIEW' }),
      job(),
    ];
    expect(await stats(jobs)).toMatchObject({ interviews: 1, interviewRate: 50 });
    expect((await stats([job({ status: 'OFFER' })])).interviewRate).toBe(100);
  });

  it('ranks missing skills, ignoring upper and lower case', async () => {
    const result = await stats([
      job({ missingSkills: ['Go', 'AWS'] }),
      job({ missingSkills: ['go'] }),
      job({ missingSkills: ['A', 'B', 'C', 'D'] }),
    ]);
    expect(result.topMissingSkills[0]).toEqual({ skill: 'Go', count: 2 });
    expect(result.topMissingSkills).toHaveLength(5);
  });
});
