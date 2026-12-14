const FILLER = new Set(['a', 'and', 'at', 'for', 'in', 'job', 'jobs', 'of', 'the', 'work', '&']);

/** Titles use these for the same job. */
const SAME_ROLE = ['developer', 'engineer', 'programmer'];

/**
 * How many of the searched words are in the text, from 0 to 1. Whole words only, so "java" does
 * not find "JavaScript", but "hotel" finds "Hotels" and "frontend" finds "Front-End".
 */
export function matchScore(query: string, text: string): number {
  const all = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))];
  const useful = all.filter((word) => !FILLER.has(word));
  const words = useful.length > 0 ? useful : all;
  if (words.length === 0) return 0;
  const lower = text.toLowerCase();
  const joined = compact(lower);
  if (words.length > 1 && compact(words.join('')).length >= MIN_JOINED) {
    if (joined.includes(compact(words.join('')))) return 1;
  }
  const found = words.filter((word) =>
    (SAME_ROLE.includes(word) ? SAME_ROLE : [word]).some((same) => hasWord(same, lower, joined)),
  );
  return found.length / words.length;
}

/** Shorter words would be found inside unrelated ones. */
const MIN_JOINED = 6;
const compact = (text: string) => text.replace(/[^\p{L}\p{M}\p{N}]/gu, '');

function hasWord(word: string, text: string, joined: string): boolean {
  // Languages such as Thai do not put spaces between words.
  if (/[^\p{Script=Latin}\p{Script=Common}]/u.test(word)) return text.includes(word);
  if (word.length >= MIN_JOINED && joined.includes(compact(word)) && compact(word)) return true;
  const stem = (word.length > 3 ? word.replace(/s$/, '') : word).replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
  return new RegExp(`(?<![\\p{L}\\p{N}])${stem}(?:s|es)?(?![\\p{L}\\p{N}])`, 'u').test(text);
}
