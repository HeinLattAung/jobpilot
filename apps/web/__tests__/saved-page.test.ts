import { afterEach, describe, expect, it, vi } from 'vitest';
import { bookmarkCode, forgetPage, keepPage, keptPage, readPage } from '@/lib/saved-page';

const read = (page: Record<string, string>) => readPage(new URLSearchParams(page));

describe('readPage', () => {
  it('reads the title forms of LinkedIn', () => {
    const linkedIn = 'https://th.linkedin.com/jobs/view/1';
    expect(
      read({
        title: 'Senior Frontend Engineer - WMS ที่ Makro PRO — สวนหลวง | LinkedIn Jobs',
        url: linkedIn,
      }),
    ).toMatchObject({
      title: 'Senior Frontend Engineer - WMS',
      company: 'Makro PRO',
      location: 'สวนหลวง',
    });
    expect(
      read({ title: 'Developer at Acme — Bangkok | LinkedIn Jobs', url: linkedIn }),
    ).toMatchObject({ title: 'Developer', company: 'Acme', location: 'Bangkok' });
    expect(
      read({
        title: '(3) Acme Co., Ltd. hiring Full-Stack Developer in Bangkok, Thailand | LinkedIn',
        url: 'https://th.linkedin.com/jobs/view/dev-at-acme-123?trk=public_jobs&utm_source=x',
        heading: 'Something else',
        text: ' About the job ',
      }),
    ).toMatchObject({
      company: 'Acme Co., Ltd.',
      title: 'Full-Stack Developer',
      location: 'Bangkok, Thailand',
      url: 'https://th.linkedin.com/jobs/view/dev-at-acme-123',
      description: 'About the job',
    });
    expect(
      read({ title: 'Developer | Acme | LinkedIn', url: 'https://www.linkedin.com/jobs/view/1/' }),
    ).toMatchObject({ title: 'Developer', company: 'Acme' });
  });

  it('takes the open job out of a LinkedIn search', () => {
    expect(
      read({
        title: 'React Jobs | LinkedIn',
        heading: 'React Developer',
        url: 'https://www.linkedin.com/jobs/search/?currentJobId=42&keywords=react',
      }),
    ).toMatchObject({ title: 'React Developer', url: 'https://www.linkedin.com/jobs/view/42/' });
  });

  it('uses the heading or the title of other sites', () => {
    expect(
      read({
        title: 'Remote Engineer at Twilio - Jobicy',
        heading: 'Engineer\n(French)',
        url: 'https://jobicy.com/jobs/1',
      }),
    ).toMatchObject({ title: 'Engineer (French)', company: 'Twilio' });
    expect(
      read({ title: 'Nurse - Careers', url: 'https://example.com/?id=7#apply' }),
    ).toMatchObject({ title: 'Nurse', company: '', url: 'https://example.com/?id=7' });
  });

  it('keeps unsafe links and very long text out', () => {
    const page = read({ url: 'javascript:alert(1)', text: 'a'.repeat(30_000) });
    expect(page.url).toBe('');
    expect(page.description).toHaveLength(20_000);
  });
});

describe('a kept page', () => {
  afterEach(() => vi.useRealTimers());

  it('waits for the form, but not forever', () => {
    vi.useFakeTimers();
    expect(keptPage()).toBeNull();
    keepPage('#title=Developer');
    expect(keptPage()).toMatchObject({ title: 'Developer' });
    vi.advanceTimersByTime(31 * 60_000);
    expect(keptPage()).toBeNull();
    keepPage('#title=Developer');
    forgetPage();
    expect(keptPage()).toBeNull();
  });
});

describe('bookmarkCode', () => {
  it('opens the save page with the selected text', () => {
    document.title = 'Tester at Acme & Sons';
    document.body.innerHTML = '<h1>Tester</h1><p>We test things.</p>';
    getSelection()?.selectAllChildren(document.querySelector('p') as Element);
    const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
    const code = decodeURIComponent(
      bookmarkCode('https://jobpilot.test').replace('javascript:', ''),
    );
    new Function(code)();
    const url = new URL(String(open.mock.calls[0]?.[0]));
    expect(url.origin + url.pathname + url.search).toBe('https://jobpilot.test/save');
    expect(readPage(new URLSearchParams(url.hash.slice(1)))).toMatchObject({
      company: 'Acme & Sons',
      description: 'We test things.',
    });
    open.mockRestore();
  });
});
