import { describe, expect, it } from 'vitest';
import { jobSiteLinks } from '@/lib/job-sites';

describe('jobSiteLinks', () => {
  it('opens the local site of a country', () => {
    expect(jobSiteLinks('c# & react', 'TH')).toEqual([
      {
        name: 'Google',
        url: 'https://www.google.com/search?q=c%23+%26+react+jobs+in+Thailand&udm=8',
      },
      {
        name: 'LinkedIn',
        url: 'https://www.linkedin.com/jobs/search/?keywords=c%23+%26+react&location=Thailand',
      },
      { name: 'Indeed', url: 'https://th.indeed.com/jobs?q=c%23+%26+react' },
      { name: 'JobsDB', url: 'https://th.jobsdb.com/jobs?keywords=c%23+%26+react' },
      { name: 'JobThai', url: 'https://www.jobthai.com/en/jobs?keyword=c%23+%26+react' },
      { name: 'JOBTOPGUN', url: 'https://www.jobtopgun.com/en/jobs?keywords=c%23+%26+react' },
    ]);
  });

  it('searches everywhere without a country', () => {
    const links = jobSiteLinks('react', null);
    expect(links.map(({ name }) => name)).toEqual(['Google', 'LinkedIn', 'Indeed']);
    expect(links[2]?.url).toBe('https://www.indeed.com/jobs?q=react');
    expect(jobSiteLinks('react', 'GB')[2]?.url).toBe('https://uk.indeed.com/jobs?q=react');
  });
});
