import { CompanySitesAdapter } from './company-sites.adapter';
import { GreenhousePages } from './greenhouse';
import { LeverPages } from './lever';
import { SmartRecruitersPages } from './smart-recruiters';

const text = 'Welcome guests and help them with their stay. '.repeat(4);

describe('company sites', () => {
  const fetchMock = jest.fn<Promise<Response>, [URL]>();
  /** Answers by the end of the address; everything else is down. */
  const answer = (answers: Record<string, unknown>) =>
    fetchMock.mockImplementation(async ({ pathname }) => {
      const found = Object.entries(answers).find(([end]) => pathname.endsWith(end));
      return found ? Response.json(found[1]) : Response.json({}, { status: 500 });
    });

  beforeEach(() => {
    fetchMock.mockReset();
    jest.spyOn(globalThis, 'fetch').mockImplementation(fetchMock as unknown as typeof fetch);
  });
  afterEach(() => jest.restoreAllMocks());

  it('reads SmartRecruiters openings with their text', async () => {
    answer({
      'AccorHotel/postings': {
        content: [
          {
            id: '7',
            name: 'Guest Service Agent',
            releasedDate: '2026-12-11T00:00:00.000Z',
            location: { fullLocation: 'Bangkok, Thailand', remote: false },
          },
          { id: '../evil', name: 'Broken' },
        ],
      },
      'postings/7': {
        postingUrl: 'https://jobs.smartrecruiters.com/AccorHotel/7',
        jobAd: {
          sections: { jobDescription: { title: 'Job Description', text: `<p>${text}</p>` } },
        },
      },
    });
    const jobs = await new SmartRecruitersPages().search('hotel', 'TH');
    expect(jobs).toEqual([
      expect.objectContaining({
        source: 'Company sites',
        company: 'Accor Hotels',
        location: 'Bangkok, Thailand',
        url: 'https://jobs.smartrecruiters.com/AccorHotel/7',
      }),
    ]);
    expect(fetchMock.mock.calls[0]?.[0].searchParams.get('country')).toBe('th');
  });

  it('searches Greenhouse lists by title and place', async () => {
    const opening = (id: number, title: string, place: string) => ({
      id,
      title,
      location: { name: place },
      absolute_url: `https://careersatagoda.com/job/${id}`,
      updated_at: '2026-12-01T00:00:00Z',
    });
    answer({
      'agoda/jobs': {
        jobs: [
          opening(1, 'Frontend Engineer', 'Bangkok'),
          opening(2, 'Frontend Engineer', 'Singapore'),
          opening(3, 'Accountant', 'Bangkok'),
        ],
      },
      'jobs/1': { content: `&lt;p&gt;${text}&lt;/p&gt;` },
    });
    const pages = new GreenhousePages();
    const jobs = await pages.search('front end engineer', 'TH');
    expect(jobs.map(({ id }) => id)).toEqual(['greenhouse-1']);
    expect(jobs[0]?.description).toBe(text.trim());
  });

  it('goes on while one system answers, and fails when none does', async () => {
    answer({
      'postings/ninjavan': [
        {
          id: 'a',
          text: 'Warehouse Lead',
          hostedUrl: 'https://jobs.lever.co/ninjavan/a',
          createdAt: 1797057117000,
          categories: { location: 'Bangkok, Thailand' },
          lists: [{ text: 'You will', content: `<li>${text}</li>` }],
        },
      ],
    });
    const sites = new CompanySitesAdapter([new LeverPages(), new GreenhousePages()]);
    expect((await sites.search('warehouse', 'TH'))[0]).toMatchObject({
      company: 'Ninja Van',
      description: `You will\n- ${text.trim()}`,
    });
    answer({});
    await expect(new CompanySitesAdapter([new GreenhousePages()]).search('x')).rejects.toThrow();
  });
});
