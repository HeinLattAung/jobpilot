/** Countries to search in, by ISO code. */
export const SEARCH_COUNTRIES = {
  TH: 'Thailand',
  SG: 'Singapore',
  MY: 'Malaysia',
  VN: 'Vietnam',
  ID: 'Indonesia',
  PH: 'Philippines',
  MM: 'Myanmar',
  HK: 'Hong Kong',
  JP: 'Japan',
  KR: 'South Korea',
  IN: 'India',
  AU: 'Australia',
  NZ: 'New Zealand',
  AE: 'United Arab Emirates',
  GB: 'United Kingdom',
  IE: 'Ireland',
  DE: 'Germany',
  NL: 'Netherlands',
  FR: 'France',
  ES: 'Spain',
  PT: 'Portugal',
  PL: 'Poland',
  SE: 'Sweden',
  CH: 'Switzerland',
  US: 'United States',
  CA: 'Canada',
} as const;
export type SearchCountry = keyof typeof SEARCH_COUNTRIES;
export const isSearchCountry = (value: unknown): value is SearchCountry =>
  typeof value === 'string' && Object.hasOwn(SEARCH_COUNTRIES, value);

export const JOB_SEARCH_LIMITS = {
  queryMin: 2,
  queryMax: 100,
  results: 60,
  weakResults: 10,
} as const;

/**
 * Job sites whose free API lets other apps show their jobs, with their name and a link, and the
 * career pages that companies publish themselves.
 */
export const JOB_SOURCES = [
  'Himalayas',
  'Jobicy',
  'Arbeitnow',
  'Remotive',
  'Company sites',
] as const;
export type JobSource = (typeof JOB_SOURCES)[number];

export interface FoundJob {
  /** Unique across all sources. */
  id: string;
  source: JobSource;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  /** The job on its source's own site. */
  url: string;
  postedAt: string | null;
  /** Plain text. */
  description: string;
}

export interface JobSearchView {
  /** The searched words are in the title or the company name. Best match first. */
  jobs: FoundJob[];
  /** The words are only somewhere in the text, so these often do not fit. */
  weakJobs: FoundJob[];
  /** Sources that did not answer this time. */
  unavailable: JobSource[];
}
