import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import { matchScore } from '../../../common/utils/search-match';
import { TtlCache } from '../../../common/utils/ttl-cache';
import type { IJobSource } from '../../domain/ports/job-source.port';
import { fetchJson } from './fetch-json';
import { isIn } from './places';
import { parseEach, toFoundJob, webUrl } from './to-found-job';

const page = z.object({ jobs: z.array(z.unknown()) });
const job = z.object({
  id: z.number(),
  url: webUrl,
  title: z.string(),
  company_name: z.string(),
  tags: z.array(z.string()),
  publication_date: z.string(),
  candidate_required_location: z.string(),
  salary: z.string().nullish(),
  description: z.string(),
});
type Job = z.infer<typeof job>;

const SIX_HOURS_MS = 6 * 3_600_000;

/**
 * https://remotive.com/api-documentation: free, without a key. Remotive must be named and linked,
 * and asks for at most four requests a day, so the whole list is kept and searched here.
 */
export class RemotiveAdapter implements IJobSource {
  readonly name = 'Remotive';
  private readonly newest = new TtlCache<Job[]>(SIX_HOURS_MS, 1);

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const jobs = await this.newest.get('newest', async () =>
      parseEach(
        job,
        page.parse(await fetchJson(new URL('https://remotive.com/api/remote-jobs'))).jobs,
      ),
    );
    return jobs
      .filter((found) => matchScore(query, [found.title, ...found.tags].join(', ')) >= 0.5)
      .filter(
        ({ candidate_required_location: place }) =>
          /worldwide|anywhere/i.test(place) || isIn(country, place),
      )
      .flatMap(
        (found) =>
          toFoundJob({
            id: `remotive-${found.id}`,
            source: this.name,
            title: found.title,
            company: found.company_name,
            location: `Remote, ${found.candidate_required_location}`,
            salary: found.salary,
            url: found.url,
            postedAt: new Date(`${found.publication_date}Z`),
            html: found.description,
          }) ?? [],
      );
  }
}
