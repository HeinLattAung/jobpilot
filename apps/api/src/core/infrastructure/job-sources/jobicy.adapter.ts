import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import type { IJobSource } from '../../domain/ports/job-source.port';
import { fetchJson } from './fetch-json';
import { parseEach, toFoundJob, webUrl } from './to-found-job';

const page = z.object({ jobs: z.array(z.unknown()) });
const job = z.object({
  id: z.number(),
  url: webUrl,
  jobTitle: z.string(),
  companyName: z.string(),
  jobGeo: z.string(),
  jobDescription: z.string(),
  pubDate: z.string(),
  salaryMin: z.coerce.number().nullish(),
  salaryMax: z.coerce.number().nullish(),
  salaryCurrency: z.string().nullish(),
  salaryPeriod: z.string().nullish(),
});

/** The countries Jobicy knows. For the others it is asked for jobs open to everyone. */
const GEO: Partial<Record<SearchCountry, string>> = {
  TH: 'thailand',
  SG: 'singapore',
  MY: 'malaysia',
  VN: 'vietnam',
  PH: 'philippines',
  HK: 'hong-kong',
  JP: 'japan',
  KR: 'south-korea',
  AU: 'australia',
  NZ: 'new-zealand',
  AE: 'united-arab-emirates',
  GB: 'uk',
  IE: 'ireland',
  DE: 'germany',
  NL: 'netherlands',
  FR: 'france',
  ES: 'spain',
  PT: 'portugal',
  PL: 'poland',
  SE: 'sweden',
  CH: 'switzerland',
  US: 'usa',
  CA: 'canada',
};

/** https://github.com/Jobicy/remote-jobs-api: free, without a key. Jobicy must be named and linked. */
export class JobicyAdapter implements IJobSource {
  readonly name = 'Jobicy';

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const url = new URL('https://jobicy.com/api/jobs');
    url.searchParams.set('count', '30');
    url.searchParams.set('order', 'match');
    // A comma would mean "or", and quotes a phrase.
    url.searchParams.set('tag', query.replace(/[,"]/g, ' ').trim());
    if (country) url.searchParams.set('geo', GEO[country] ?? 'anywhere');
    const { jobs } = page.parse(await fetchJson(url));
    return parseEach(job, jobs).flatMap(
      (found) =>
        toFoundJob({
          id: `jobicy-${found.id}`,
          source: this.name,
          title: found.jobTitle,
          company: found.companyName,
          location: `Remote, ${found.jobGeo.replace(/\s+/g, ' ')}`,
          salary: {
            min: found.salaryMin,
            max: found.salaryMax,
            currency: found.salaryCurrency,
            per: found.salaryPeriod,
          },
          url: found.url,
          postedAt: new Date(found.pubDate),
          html: found.jobDescription,
        }) ?? [],
    );
  }
}
