import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { z } from 'zod';
import { mapLimit } from '../../../../common/utils/map-limit';
import { fetchJson } from '../fetch-json';
import { parseEach, toFoundJob, webUrl } from '../to-found-job';
import { askAll, bestOpenings, type ICompanyPages } from './company-listing';

/** The name in the address of the career page, and the name people know. */
const COMPANIES = {
  AccorHotel: 'Accor Hotels',
  Accor: 'Accor Hotels',
  BanyanTree: 'Banyan Tree Hotels & Resorts',
  Grab: 'Grab',
  DeliveryHero: 'Delivery Hero',
  BoschGroup: 'Bosch',
  WesternDigital: 'Western Digital',
  Continental: 'Continental',
  NielsenIQ: 'NielsenIQ',
  AveryDennison: 'Avery Dennison',
  Securitas: 'Securitas',
  Canva: 'Canva',
};

const list = z.object({ content: z.array(z.unknown()) });
const opening = z.object({
  id: z.string().regex(/^[\w-]+$/),
  name: z.string(),
  releasedDate: z.string(),
  location: z.object({ fullLocation: z.string(), remote: z.boolean().nullish() }),
});
const section = z.object({ title: z.string().nullish(), text: z.string().nullish() }).nullish();
const details = z.object({
  postingUrl: webUrl,
  jobAd: z.object({
    sections: z.object({
      jobDescription: section,
      qualifications: section,
      additionalInformation: section,
      companyDescription: section,
    }),
  }),
});

const PARALLEL = 6;

/** https://developers.smartrecruiters.com/docs/posting-api: public openings, without a key. */
export class SmartRecruitersPages implements ICompanyPages {
  async search(query: string, country?: SearchCountry): Promise<FoundJob[]> {
    const openings = await askAll(Object.entries(COMPANIES), async ([id, company]) => {
      const url = new URL(`https://api.smartrecruiters.com/v1/companies/${id}/postings`);
      url.searchParams.set('q', query);
      url.searchParams.set('limit', '100');
      if (country) url.searchParams.set('country', country.toLowerCase());
      const found = parseEach(opening, list.parse(await fetchJson(url)).content);
      return found.map((item) => ({ ...item, title: item.name, page: id, company }));
    });
    const jobs = await mapLimit(bestOpenings(openings, query), PARALLEL, async (found) => {
      const url = `https://api.smartrecruiters.com/v1/companies/${found.page}/postings/${found.id}`;
      const { postingUrl, jobAd } = details.parse(await fetchJson(new URL(url)));
      const { jobDescription, qualifications, additionalInformation, companyDescription } =
        jobAd.sections;
      return toFoundJob({
        id: `smartrecruiters-${found.id}`,
        source: 'Company sites',
        title: found.title,
        company: found.company,
        location: `${found.location.remote ? 'Remote, ' : ''}${found.location.fullLocation}`,
        url: postingUrl,
        postedAt: new Date(found.releasedDate),
        html: [jobDescription, qualifications, additionalInformation, companyDescription]
          .map((part) => (part?.text ? `<h3>${part.title ?? ''}</h3>${part.text}` : ''))
          .join(''),
      });
    });
    return jobs.filter((found) => found !== null);
  }
}
