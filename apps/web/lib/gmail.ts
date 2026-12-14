import type { EmailView, JobCard } from '@jobpilot/shared';

const DAY_MS = 86_400_000;
/** Legal endings that emails usually leave out, like "Co., Ltd." or "GmbH". */
const LEGAL_ENDING =
  /[\s,]+(?:\([^)]*\)|(?:co|ltd|limited|inc|llc|plc|corp|corporation|company|gmbh|ag|pte|pty|sdn|bhd|pcl)\.?)$/i;

/** "Acme (Thailand) Co., Ltd." is "Acme" in most emails. */
function shortName(company: string): string {
  let name = company.replace(/"/g, ' ').replace(/\s+/g, ' ').trim();
  while (LEGAL_ENDING.test(name)) name = name.replace(LEGAL_ENDING, '');
  return name;
}

/**
 * Opens the user's own Gmail with a search for emails that name the company, spam included, since
 * they applied. JobPilot itself never sees any email.
 */
export function gmailRepliesUrl({
  company,
  appliedAt,
  createdAt,
}: Pick<JobCard, 'company' | 'appliedAt' | 'createdAt'>): string {
  // A day earlier, because Gmail counts days in the user's time zone.
  const since = new Date(Date.parse(appliedAt ?? createdAt) - DAY_MS);
  const day = since.toISOString().slice(0, 10).replaceAll('-', '/');
  const query = `"${shortName(company)}" -from:me in:anywhere after:${day}`;
  return `https://mail.google.com/mail/#search/${encodeURIComponent(query)}`;
}

/** Opens a new email in the user's own Gmail, filled in. They add the address and send it. */
export function gmailDraftUrl({ subject, body }: EmailView): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', su: subject, body });
  return `https://mail.google.com/mail/?${params}`;
}

/** The same for the mail app of the device. */
export function mailAppUrl({ subject, body }: EmailView): string {
  // Mail apps show a "+" as it is, so spaces must be "%20".
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
}
