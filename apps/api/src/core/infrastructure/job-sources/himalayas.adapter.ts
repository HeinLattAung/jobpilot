import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import type { IJobSource } from '../../domain/ports/job-source.port';
import { fetchJson } from './fetch-json';
import { parseEach, toFoundJob, webUrl } from './to-found-job';

const page = z.object({ jobs: z.array(z.unknown()) });
const job = z.object({
  title: z.string(),
  companyName: z.string(),
  locationRestrictions: z.array(z.string()).nullish(),
  minSalary: z.number().nullish(),
  maxSalary: z.number().nullish(),
  salaryPeriod: z.string().nullish(),
  currency: z.string().nullish(),
  description: z.string(),
  pubDate: z.number(),
  applicationLink: webUrl,
  guid: z.string(),
});

const PAGES = [1, 2];
const MAX_PLACES = 3;

/** https://himalayas.app/api: free, without a key. The job link must stay as it is. */
export class HimalayasAdapter implements IJobSource {
  readonly name = 'Himalayas';

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const pages = await Promise.all(
      PAGES.map(async (number) => {
        const url = new URL('https://himalayas.app/jobs/api/search');
        url.searchParams.set('q', query);
        url.searchParams.set('ai_training', 'hide');
        url.searchParams.set('page', String(number));
        if (country) url.searchParams.set('country', country);
        return page.parse(await fetchJson(url)).jobs;
      }),
    );
    return parseEach(job, pages.flat()).flatMap((found) => {
      const places = found.locationRestrictions ?? [];
      const more = places.length - MAX_PLACES;
      return (
        toFoundJob({
          id: `himalayas-${found.guid}`,
          source: this.name,
          title: found.title,
          company: found.companyName,
          location: places.length
            ? `Remote, ${places.slice(0, MAX_PLACES).join(', ')}${more > 0 ? ` and ${more} more` : ''}`
            : 'Remote, anywhere',
          salary: {
            min: found.minSalary,
            max: found.maxSalary,
            currency: found.currency,
            per: found.salaryPeriod,
          },
          url: found.applicationLink,
          postedAt: new Date(found.pubDate * 1000),
          html: found.description,
        }) ?? []
      );
    });
  }
}
