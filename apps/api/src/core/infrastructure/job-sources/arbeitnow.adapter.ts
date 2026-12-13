import { SEARCH_COUNTRIES, type FoundJob, type SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import { TtlCache } from '../../../common/utils/ttl-cache';
import type { IJobSource } from '../../domain/ports/job-source.port';
import { fetchJson } from './fetch-json';
import { parseEach, toFoundJob, webUrl } from './to-found-job';

const page = z.object({ data: z.array(z.unknown()) });
const job = z.object({
  slug: z.string(),
  company_name: z.string(),
  title: z.string(),
  description: z.string(),
  remote: z.boolean(),
  url: webUrl,
  tags: z.array(z.string()),
  location: z.string(),
  created_at: z.number(),
});
type Job = z.infer<typeof job>;

const HOUR_MS = 3_600_000;

/**
 * https://www.arbeitnow.com/blog/job-board-api: free, without a key, mostly jobs in Europe. It has
 * no search, so the newest jobs are fetched once an hour and searched here.
 */
export class ArbeitnowAdapter implements IJobSource {
  readonly name = 'Arbeitnow';
  private readonly newest = new TtlCache<Job[]>(HOUR_MS, 1);

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const jobs = await this.newest.get('newest', async () => {
      const url = new URL('https://www.arbeitnow.com/api/job-board-api');
      return parseEach(job, page.parse(await fetchJson(url)).data);
    });
    const words = query.toLowerCase().split(/\s+/);
    const place = country && SEARCH_COUNTRIES[country].toLowerCase();
    return jobs
      .filter(({ title, tags, company_name: company }) => {
        const text = [title, company, ...tags].join(' ').toLowerCase();
        return words.every((word) => text.includes(word));
      })
      .filter(({ location }) => !place || location.toLowerCase().includes(place))
      .flatMap(
        (found) =>
          toFoundJob({
            id: `arbeitnow-${found.slug}`,
            source: this.name,
            title: found.title,
            company: found.company_name,
            location: found.remote ? `Remote, ${found.location}` : found.location,
            url: found.url,
            postedAt: new Date(found.created_at * 1000),
            html: found.description,
          }) ?? [],
      );
  }
}
