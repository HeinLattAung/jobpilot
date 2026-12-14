import { SEARCH_COUNTRIES, type SearchCountry } from '@jobpilot/shared';

/** JobsDB and Jobstreet are one company with a site per country. */
const JOBSDB: Partial<Record<SearchCountry, [name: string, host: string]>> = {
  TH: ['JobsDB', 'th.jobsdb.com'],
  HK: ['JobsDB', 'hk.jobsdb.com'],
  SG: ['Jobstreet', 'sg.jobstreet.com'],
  MY: ['Jobstreet', 'my.jobstreet.com'],
  ID: ['Jobstreet', 'id.jobstreet.com'],
  PH: ['Jobstreet', 'ph.jobstreet.com'],
};

/** Local job sites: name, address, and what they call the search words. */
const LOCAL: Partial<Record<SearchCountry, [name: string, url: string, words: string][]>> = {
  TH: [
    ['JobThai', 'https://www.jobthai.com/en/jobs', 'keyword'],
    ['JOBTOPGUN', 'https://www.jobtopgun.com/en/jobs', 'keywords'],
  ],
  SG: [
    ['MyCareersFuture', 'https://www.mycareersfuture.gov.sg/search', 'search'],
    ['foundit', 'https://www.foundit.sg/srp/results', 'query'],
  ],
  VN: [['VietnamWorks', 'https://www.vietnamworks.com/viec-lam', 'q']],
  MM: [['JobNet', 'https://www.jobnet.com.mm/jobs', 'kw']],
  AU: [['SEEK', 'https://www.seek.com.au/jobs', 'keywords']],
  NZ: [['SEEK', 'https://www.seek.co.nz/jobs', 'keywords']],
};

function indeedHost(country: SearchCountry | null): string {
  if (!country || country === 'US' || country === 'MM') return 'www.indeed.com';
  return `${country === 'GB' ? 'uk' : country.toLowerCase()}.indeed.com`;
}

/**
 * The same search on the big job sites. They do not let other apps show their jobs, so these
 * links open the sites themselves.
 */
export function jobSiteLinks(query: string, country: SearchCountry | null) {
  const place = country && SEARCH_COUNTRIES[country];
  const link = (name: string, base: string, params: Record<string, string>) => ({
    name,
    url: `${base}?${new URLSearchParams(params)}`,
  });
  const jobsDb = country && JOBSDB[country];
  return [
    link('Google', 'https://www.google.com/search', {
      q: `${query} jobs${place ? ` in ${place}` : ''}`,
      udm: '8',
    }),
    link('LinkedIn', 'https://www.linkedin.com/jobs/search/', {
      keywords: query,
      ...(place && { location: place }),
    }),
    link('Indeed', `https://${indeedHost(country)}/jobs`, { q: query }),
    ...(jobsDb ? [link(jobsDb[0], `https://${jobsDb[1]}/jobs`, { keywords: query })] : []),
    ...((country && LOCAL[country]) ?? []).map(([name, url, words]) =>
      link(name, url, { [words]: query }),
    ),
  ];
}
