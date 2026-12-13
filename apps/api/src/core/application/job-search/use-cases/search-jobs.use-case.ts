import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import {
  JOB_SEARCH_LIMITS,
  type FoundJob,
  type JobSearchView,
  type SearchCountry,
} from '@jobpilot/shared';
import { AppException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IJobSource } from '../../../domain/ports/job-source.port';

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
    return {
      jobs: withoutRepeats(bestFirst(found, query)).slice(0, JOB_SEARCH_LIMITS.results),
      unavailable: failed.map(({ name }) => name),
    };
  }
}

/** The more of the searched words are in the title, the higher; then the newest first. */
function bestFirst(jobs: FoundJob[], query: string): FoundJob[] {
  const words = [...new Set(query.toLowerCase().split(/\s+/))];
  const score = ({ title }: FoundJob) =>
    words.filter((word) => title.toLowerCase().includes(word)).length;
  return jobs
    .map((job) => ({ job, score: score(job) }))
    .sort((a, b) => b.score - a.score || (b.job.postedAt ?? '').localeCompare(a.job.postedAt ?? ''))
    .map(({ job }) => job);
}

/** Companies post one job on several sites. */
function withoutRepeats(jobs: FoundJob[]): FoundJob[] {
  const seen = new Set<string>();
  return jobs.filter(({ company, title }) => {
    const key = `${company}\n${title}`.toLowerCase();
    return !seen.has(key) && seen.add(key);
  });
}
