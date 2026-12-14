import { JOB_LIMITS, type CreateJobFormValues } from '@jobpilot/shared';

/** Where the Add job form opens with a saved page. */
export const NEW_JOB_FROM_PAGE = '/jobs/new?from=page';

const STORAGE_KEY = 'jobpilot.saved-page';
/** Long enough to log in first; after that a forgotten page should not come back. */
const MAX_AGE_MS = 30 * 60_000;

/**
 * The code behind the "Save to JobPilot" bookmark. It runs on a job page when the user clicks it
 * and passes on only the address, the title, the main heading and the text the user selected.
 * They travel after the "#", a part of the address that is never sent to any server.
 */
export function bookmarkCode(origin: string): string {
  const code = `(()=>{const h=document.querySelector('h1');const p=new URLSearchParams({url:location.href,title:document.title,heading:h?h.innerText:'',text:String(getSelection()).slice(0,${JOB_LIMITS.descriptionMax})});const u='${origin}/save#'+p;const w=open(u);if(w)w.opener=null;else location.href=u})()`;
  return `javascript:${encodeURIComponent(code)}`;
}

/** Keeps the page in this tab, so it survives a login on the way to the form. */
export function keepPage(hash: string): void {
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ page: hash.replace(/^#/, ''), at: Date.now() }),
  );
}

export function forgetPage(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function keptPage(): CreateJobFormValues | null {
  try {
    const { page, at } = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as {
      page: string;
      at: number;
    };
    return Date.now() - at < MAX_AGE_MS ? readPage(new URLSearchParams(page)) : null;
  } catch {
    // Nothing is kept, or it is not ours.
    return null;
  }
}

/** Fills the form as well as the page allows. The user checks it before saving. */
export function readPage(page: URLSearchParams): CreateJobFormValues {
  const get = (name: string) => (page.get(name) ?? '').trim();
  const url = cleanUrl(get('url'));
  const found = readTitle(get('title'), url);
  const heading = get('heading').replace(/\s+/g, ' ');
  return {
    company: (found.company ?? '').slice(0, JOB_LIMITS.name),
    title: (found.sure || !heading ? found.title : heading).slice(0, JOB_LIMITS.name),
    location: (found.location ?? '').slice(0, JOB_LIMITS.detail),
    description: get('text').slice(0, JOB_LIMITS.descriptionMax),
    url,
    salary: '',
  };
}

function cleanUrl(text: string): string {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return '';
  }
  if (!/^https?:$/.test(url.protocol)) return '';
  // LinkedIn shows a job beside its search results; this is the address of the job alone.
  const linkedInJob = url.searchParams.get('currentJobId');
  if (isLinkedIn(url.hostname) && linkedInJob && /^\d+$/.test(linkedInJob)) {
    return `https://www.linkedin.com/jobs/view/${linkedInJob}/`;
  }
  url.hash = '';
  for (const name of [...url.searchParams.keys()]) {
    if (/^(utm_|trk$|trackingId$|refId$)/.test(name)) url.searchParams.delete(name);
  }
  return url.href.length > JOB_LIMITS.url ? `${url.origin}${url.pathname}` : url.href;
}

const isLinkedIn = (host: string) => host === 'linkedin.com' || host.endsWith('.linkedin.com');

interface FoundTitle {
  title: string;
  company?: string;
  location?: string;
  /** The title has a known form, so it is better than the page's heading. */
  sure?: boolean;
}

/** Job sites write the job, the company and their own name into the page title. */
function readTitle(pageTitle: string, url: string): FoundTitle {
  const host = url ? new URL(url).hostname : '';
  // "(3)" counts unread messages.
  const text = pageTitle.replace(/^\(\d+\+?\)\s*/, '').replace(/\s+/g, ' ');
  return (isLinkedIn(host) && readLinkedInTitle(text)) || readOtherTitle(text, host);
}

/** The forms LinkedIn uses, depending on the page and on whether the user is logged in. */
function readLinkedInTitle(pageTitle: string): FoundTitle | undefined {
  const text = pageTitle.replace(/ \| LinkedIn.*$/, '');
  // "Developer at Acme — Bangkok", also in Thai
  const at = /^(.+) (?:at|ที่) (.+?)(?: — (.+))?$/.exec(text);
  if (at?.[1]) return { title: at[1], company: at[2], location: at[3], sure: true };
  // "Acme hiring Developer in Bangkok"
  const hiring = /^(.+?) hiring (.+?)(?: in ([^-]+))?$/.exec(text);
  if (hiring?.[2]) {
    return { title: hiring[2], company: hiring[1], location: hiring[3], sure: true };
  }
  // "Developer | Acme"
  const bar = /^(.+) \| (.+)$/.exec(text);
  return bar?.[1] ? { title: bar[1], company: bar[2], sure: true } : undefined;
}

/** "Developer at Acme - Job Site" */
function readOtherTitle(pageTitle: string, host: string): FoundTitle {
  const parts = pageTitle.split(/ [|–—-] /);
  const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const last = letters(parts.at(-1) ?? '');
  if (parts.length > 1 && last && letters(host).includes(last)) parts.pop();
  const first = parts[0] ?? '';
  const at = /^(.+) at (.+)$/.exec(first);
  return at?.[1] ? { title: at[1], company: at[2] } : { title: first };
}
