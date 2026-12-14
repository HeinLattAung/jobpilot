import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import { decodeEntities } from '../../../../common/utils/html-to-text';
import { mapLimit } from '../../../../common/utils/map-limit';
import { matchScore } from '../../../../common/utils/search-match';
import { TtlCache } from '../../../../common/utils/ttl-cache';
import { fetchJson } from '../fetch-json';
import { isIn } from '../places';
import { parseEach, toFoundJob, webUrl } from '../to-found-job';
import { askAll, bestOpenings, type ICompanyPages } from './company-listing';

/** Companies with many openings in Asia. */
const COMPANIES = {
  agoda: 'Agoda',
  binance: 'Binance',
  sertis: 'Sertis',
  xendit: 'Xendit',
  okx: 'OKX',
  bybit: 'Bybit',
  stripe: 'Stripe',
  airbnb: 'Airbnb',
  datadog: 'Datadog',
  mongodb: 'MongoDB',
  workato: 'Workato',
  adyen: 'Adyen',
  thunes: 'Thunes',
};

const list = z.object({ jobs: z.array(z.unknown()) });
const opening = z.object({
  id: z.number(),
  title: z.string(),
  location: z.object({ name: z.string() }),
  absolute_url: webUrl,
  first_published: z.string().nullish(),
  updated_at: z.string(),
});
type Opening = z.infer<typeof opening>;
const details = z.object({ content: z.string() });

const HOUR_MS = 3_600_000;
const PARALLEL = 6;

/** https://docs.greenhouse.io/job-board.html: public openings, without a key and without a search. */
export class GreenhousePages implements ICompanyPages {
  private readonly lists = new TtlCache<Opening[]>(HOUR_MS, Object.keys(COMPANIES).length);

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const openings = await askAll(Object.entries(COMPANIES), async ([id, company]) => {
      const found = await this.lists.get(id, async () => {
        const url = new URL(`https://boards-api.greenhouse.io/v1/boards/${id}/jobs`);
        return parseEach(opening, list.parse(await fetchJson(url)).jobs);
      });
      return found.map((item) => ({ ...item, page: id, company }));
    });
    const fitting = openings.filter(
      ({ title, company, location }) =>
        matchScore(query, `${title}, ${company}`) >= 0.5 && isIn(country, location.name),
    );
    const jobs = await mapLimit(bestOpenings(fitting, query), PARALLEL, async (found) => {
      const url = `https://boards-api.greenhouse.io/v1/boards/${found.page}/jobs/${found.id}`;
      const { content } = details.parse(await fetchJson(new URL(url)));
      return toFoundJob({
        id: `greenhouse-${found.id}`,
        source: 'Company sites',
        title: found.title,
        company: found.company,
        location: found.location.name,
        url: found.absolute_url,
        postedAt: new Date(found.first_published ?? found.updated_at),
        // The HTML itself arrives escaped.
        html: decodeEntities(content),
      });
    });
    return jobs.filter((found) => found !== null);
  }
}
