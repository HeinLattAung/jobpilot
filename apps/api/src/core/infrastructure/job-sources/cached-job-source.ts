import type { FoundJob, JobSource, SearchCountry } from '@jobpilot/shared';
import { TtlCache } from '../../../common/utils/ttl-cache';
import type { IJobSource } from '../../domain/ports/job-source.port';

const HOUR_MS = 3_600_000;
const MAX_SEARCHES = 50;

/** The sites ask apps not to repeat a search often, so every answer is kept for an hour. */
export class CachedJobSource implements IJobSource {
  readonly name: JobSource;
  private readonly cache = new TtlCache<FoundJob[]>(HOUR_MS, MAX_SEARCHES);

  constructor(private readonly source: IJobSource) {
    this.name = source.name;
  }

  search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    return this.cache.get(`${country ?? ''} ${query.toLowerCase()}`, () =>
      this.source.search(query, country),
    );
  }
}
