import type { FoundJob, JobSource, SearchCountry } from '@jobpilot/shared';

/** A job site that can be searched. */
export interface IJobSource {
  readonly name: JobSource;
  /** Throws when the site does not answer. */
  search(query: string, country?: SearchCountry): Promise<FoundJob[]>;
}
