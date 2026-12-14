import type { FoundJob, SearchCountry } from '@jobpilot/shared';
import { mapLimit } from '../../../../common/utils/map-limit';
import { matchScore } from '../../../../common/utils/search-match';

/** A group of companies whose career pages run on the same system. */
export interface ICompanyPages {
  /** Throws when none of them answers. */
  search(query: string, country?: SearchCountry): Promise<FoundJob[]>;
}

const MAX_GOOD = 40;
const MAX_WEAK = 5;

/**
 * The best openings for a search. Their texts are loaded one by one, so there is a limit, and
 * openings that match only in the text get few places.
 */
export function bestOpenings<T extends { title: string; company: string }>(
  openings: T[],
  query: string,
): T[] {
  const rated = openings
    .map((opening) => ({
      opening,
      score: matchScore(query, opening.title) * 2 + matchScore(query, opening.company),
    }))
    .sort((a, b) => b.score - a.score);
  return [
    ...rated.filter(({ score }) => score >= 1).slice(0, MAX_GOOD),
    ...rated.filter(({ score }) => score < 1).slice(0, MAX_WEAK),
  ].map(({ opening }) => opening);
}

/** Asks every company, and only fails when no company answers. */
export async function askAll<C, T>(
  companies: C[],
  ask: (company: C) => Promise<T[]>,
): Promise<T[]> {
  const answers = await mapLimit(companies, companies.length, ask);
  if (answers.length === 0) throw new Error('no company site answered');
  return answers.flat();
}
