import type { JobCard } from '@jobpilot/shared';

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
