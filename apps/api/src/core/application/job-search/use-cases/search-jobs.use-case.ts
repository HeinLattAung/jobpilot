import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import {
  JOB_SEARCH_LIMITS,
  type FoundJob,
  type JobSearchView,
  type SearchCountry,
} from '@jobpilot/shared';
import { AppException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import { matchScore } from '../../../../common/utils/search-match';
import type { IJobSource } from '../../../domain/ports/job-source.port';

/** More than half of the searched words: "Front End" is no answer to "front desk". */
const isGood = (match: number) => match > 0.5;

/** Searches all job sites at once. One that is down does not stop the others. */
@Injectable()
export class SearchJobsUseCase {
  private readonly logger = new Logger(SearchJobsUseCase.name);

  constructor(@Inject('IJobSources') private readonly sources: IJobSource[]) {}

  async execute(query: string, country?: SearchCountry): Promise<JobSearchView> {
    const answers = await Promise.allSettled(
      this.sources.map((source) => source.search(query, country)),
    );
    const failed = this.sources.filter((source, i) => {
      const answer = answers[i];
      if (answer?.status !== 'rejected') return false;
      this.logger.warn(`${source.name}: ${String(answer.reason)}`);
      return true;
    });
    if (failed.length === this.sources.length) {
      throw new AppException(
        ErrorCode.JOB_SEARCH_UNAVAILABLE,
        'The job sites do not answer right now. Try again in a minute.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
    const found = answers.flatMap((answer) => (answer.status === 'fulfilled' ? answer.value : []));
    const rated = bestFirst(withoutRepeats(found), query);
    const pick = (fits: (match: number) => boolean, limit: number) =>
      rated
        .filter(({ match }) => fits(match))
        .slice(0, limit)
        .map(({ job }) => job);
    return {
      jobs: pick(isGood, JOB_SEARCH_LIMITS.results),
      weakJobs: pick((match) => !isGood(match), JOB_SEARCH_LIMITS.weakResults),
      unavailable: failed.map(({ name }) => name),
    };
  }
}

interface Rated {
  job: FoundJob;
  inTitle: number;
  /** In the title or the company name. */
  match: number;
}

/** The more of the searched words are in the title, the higher; then the newest first. */
function bestFirst(jobs: FoundJob[], query: string): Rated[] {
  return jobs
    .map((job) => ({
      job,
      inTitle: matchScore(query, job.title),
      match: matchScore(query, `${job.title}, ${job.company}`),
    }))
    .sort(
      (a, b) =>
        b.inTitle - a.inTitle ||
        b.match - a.match ||
        (b.job.postedAt ?? '').localeCompare(a.job.postedAt ?? ''),
    );
}

/** Companies post one job on several sites, and the same job for several places. */
function withoutRepeats(jobs: FoundJob[]): FoundJob[] {
  const seen = new Set<string>();
  return jobs.filter(({ company, title, location }) => {
    // Remote jobs are the same wherever they are listed.
    const place = location.startsWith('Remote') ? '' : location;
    const key = `${company}\n${title}\n${place}`.toLowerCase();
    return !seen.has(key) && seen.add(key);
  });
}
