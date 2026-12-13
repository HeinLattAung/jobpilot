import { ArbeitnowAdapter } from './arbeitnow.adapter';
import { CachedJobSource } from './cached-job-source';
import { HimalayasAdapter } from './himalayas.adapter';
import { JobicyAdapter } from './jobicy.adapter';

const html = `<p>${'We build tools for people who travel. '.repeat(4)}</p>`;
const himalayas = {
  title: 'Node &amp; React Developer',
  companyName: 'Acme',
  locationRestrictions: ['Thailand', 'Japan', 'India', 'Peru'],
  minSalary: 40000,
  maxSalary: 60000,
  salaryPeriod: 'annual',
  currency: 'USD',
  description: html,
  pubDate: 1796835182,
  applicationLink: 'https://himalayas.app/jobs/1?utm_source=api',
  guid: '1',
};
const arbeitnow = {
  slug: 'a',
  company_name: 'Acme',
  title: 'React Developer',
  description: html,
  remote: false,
  url: 'https://www.arbeitnow.com/jobs/a',
  tags: ['IT'],
  location: 'Berlin, Germany',
  created_at: 1797057117,
};

describe('job sources', () => {
  const fetchMock = jest.fn<Promise<Response>, [URL]>();
  const answer = (body: object, status = 200) =>
    fetchMock.mockImplementation(async () => Response.json(body, { status }));
  const asked = () => fetchMock.mock.calls.map(([url]) => url);

  beforeEach(() => {
    fetchMock.mockReset();
    jest.spyOn(globalThis, 'fetch').mockImplementation(fetchMock as unknown as typeof fetch);
  });
  afterEach(() => jest.restoreAllMocks());

  it('reads Himalayas and skips jobs with a broken link or too little text', async () => {
    answer({
      jobs: [
        himalayas,
        { ...himalayas, applicationLink: 'javascript:alert(1)' },
        { ...himalayas, description: '<p>Short</p>' },
      ],
    });
    const [first, ...others] = await new HimalayasAdapter().search('node react', 'TH');
    expect(first).toMatchObject({
      source: 'Himalayas',
      title: 'Node & React Developer',
      location: 'Remote, Thailand, Japan, India and 1 more',
      salary: '40,000 - 60,000 USD per year',
      url: himalayas.applicationLink,
    });
    expect(first?.description).not.toContain('<');
    expect(others).toHaveLength(1); // The same job again from the second page.
    expect(asked()[0]?.searchParams.get('country')).toBe('TH');
  });

  it('asks Jobicy for jobs open to everyone when it does not know the country', async () => {
    answer({ jobs: [] });
    await new JobicyAdapter().search('c, "senior"', 'MM');
    expect(asked()[0]?.searchParams.get('geo')).toBe('anywhere');
    expect(asked()[0]?.searchParams.get('tag')).not.toMatch(/[,"]/);
  });

  it('searches the newest Arbeitnow jobs, fetching them once', async () => {
    answer({ data: [arbeitnow, { ...arbeitnow, slug: 'b', title: 'Nurse' }] });
    const source = new ArbeitnowAdapter();
    expect(await source.search('react developer')).toHaveLength(1);
    expect(await source.search('react', 'DE')).toHaveLength(1);
    expect(await source.search('react', 'TH')).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps an answer for an hour, but not a failure', async () => {
    const source = new CachedJobSource(new JobicyAdapter());
    answer({}, 500);
    await expect(source.search('react')).rejects.toThrow('500');
    answer({ jobs: [] });
    await source.search('react');
    await source.search('React');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
