import { Inject, Injectable } from '@nestjs/common';
import type { Stats } from '@jobpilot/shared';
import type { IStatsRepository, JobFacts } from '../../../domain/repositories/stats.repository';

const DAY_MS = 86_400_000;
const WEEKS = 8;
const TOP_SKILLS = 5;

@Injectable()
export class GetStatsUseCase {
  constructor(@Inject('IStatsRepository') private readonly stats: IStatsRepository) {}

  /** `tzOffset` is JavaScript's getTimezoneOffset(), so weeks start on the user's Monday. */
  async execute(userId: string, tzOffset = 0, now = new Date()): Promise<Stats> {
    const jobs = await this.stats.jobFacts(userId);
    const thisWeek = mondayOf(now, tzOffset);
    const weekly = Array.from({ length: WEEKS }, (_, i) => {
      const start = thisWeek - (WEEKS - 1 - i) * 7 * DAY_MS;
      const count = jobs.filter((j) => j.appliedAt && mondayOf(j.appliedAt, tzOffset) === start);
      return { weekStart: new Date(start).toISOString().slice(0, 10), count: count.length };
    });

    const interviewed = jobs.filter(reachedInterview);
    // A job can be moved straight to Interview; counting it as applied keeps the rate below 100%.
    const applied = jobs.filter((j) => j.appliedAt || reachedInterview(j));
    return {
      totalJobs: jobs.length,
      appliedThisWeek: weekly.at(-1)?.count ?? 0,
      interviews: jobs.filter((j) => j.status === 'INTERVIEW').length,
      interviewRate: applied.length
        ? Math.round((interviewed.length / applied.length) * 100)
        : null,
      weekly,
      topMissingSkills: topSkills(jobs),
    };
  }
}

/** Midnight of that week's Monday in the user's time zone, written as if it were UTC. */
function mondayOf(date: Date, tzOffset: number): number {
  const day = Math.floor((date.getTime() - tzOffset * 60_000) / DAY_MS);
  // Day 0 (1 January 1970) was a Thursday.
  return (day - ((day + 3) % 7)) * DAY_MS;
}

function reachedInterview(job: JobFacts): boolean {
  return [job.status, ...job.reached].some((s) => s === 'INTERVIEW' || s === 'OFFER');
}

function topSkills(jobs: JobFacts[]): Stats['topMissingSkills'] {
  const counts = new Map<string, { skill: string; count: number }>();
  for (const skill of jobs.flatMap((j) => j.missingSkills)) {
    const entry = counts.get(skill.toLowerCase()) ?? { skill, count: 0 };
    entry.count++;
    counts.set(skill.toLowerCase(), entry);
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill))
    .slice(0, TOP_SKILLS);
}
