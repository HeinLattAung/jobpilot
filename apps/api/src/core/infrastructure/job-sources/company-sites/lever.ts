import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import { matchScore } from '../../../../common/utils/search-match';
import { TtlCache } from '../../../../common/utils/ttl-cache';
import { fetchJson } from '../fetch-json';
import { isIn } from '../places';
import { parseEach, toFoundJob, webUrl } from '../to-found-job';
import { askAll, bestOpenings, type ICompanyPages } from './company-listing';

/** Companies with many openings in Asia. */
const COMPANIES = {
  lalamove: 'Lalamove',
  ninjavan: 'Ninja Van',
  crypto: 'Crypto.com',
  nium: 'Nium',
  coingecko: 'CoinGecko',
};

const opening = z.object({
  id: z.string(),
  text: z.string(),
  hostedUrl: webUrl,
  createdAt: z.number(),
  categories: z.object({
    location: z.string().nullish(),
    allLocations: z.array(z.string()).nullish(),
  }),
  description: z.string().nullish(),
  lists: z.array(z.object({ text: z.string(), content: z.string() })).nullish(),
  additional: z.string().nullish(),
});
type Opening = z.infer<typeof opening>;

const HOUR_MS = 3_600_000;

/** https://github.com/lever/postings-api: public openings with their text, without a key. */
export class LeverPages implements ICompanyPages {
  private readonly lists = new TtlCache<Opening[]>(HOUR_MS, Object.keys(COMPANIES).length);

  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const openings = await askAll(Object.entries(COMPANIES), async ([id, company]) => {
      const found = await this.lists.get(id, async () => {
        const url = new URL(`https://api.lever.co/v0/postings/${id}?mode=json`);
        return parseEach(opening, z.array(z.unknown()).parse(await fetchJson(url)));
      });
      return found.map((item) => ({
        ...item,
        title: item.text,
        company,
        location:
          item.categories.allLocations?.join(', ') || (item.categories.location ?? 'Not stated'),
      }));
    });
    const fitting = openings.filter(
      ({ title, company, location }) =>
        matchScore(query, `${title}, ${company}`) >= 0.5 && isIn(country, location),
    );
    return bestOpenings(fitting, query).flatMap(
      (found) =>
        toFoundJob({
          id: `lever-${found.id}`,
          source: 'Company sites',
          title: found.title,
          company: found.company,
          location: found.location,
          url: found.hostedUrl,
          postedAt: new Date(found.createdAt),
          html: [
            found.description ?? '',
            ...(found.lists ?? []).map(
              ({ text, content }) => `<h3>${text}</h3><ul>${content}</ul>`,
            ),
            found.additional ?? '',
          ].join('<br>'),
        }) ?? [],
    );
  }
}
