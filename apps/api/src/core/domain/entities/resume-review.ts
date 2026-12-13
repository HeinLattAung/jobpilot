import type { ResumeSuggestion } from '@jobpilot/shared';

export interface ResumeReview {
  resumeId: string;
  suggestions: ResumeSuggestion[];
  createdAt: Date;
}

/** Bullet characters at the start of a line; they stay in the resume and are not part of a line. */
const BULLET = /^[\s\-*•·▪●–]+/;
const WORK_HEADING =
  /^[^\S\n]*((work|professional)\s+)?(experience|employment|projects|work history)\b/im;
const MODEST =
  /\b(basics?|beginner|familiar|learning|junior|help(s|ed|ing)?|assist(s|ed|ing)?|support(ed|ing)|contribut(e|es|ed|ing))\b/i;
/** Words for the candidate, which must not end up in the resume itself. */
const ABOUT_THE_JOB = /\b(you|your|requirements?|required|matching|job description)\b/i;
/** Praise that says nothing checkable. Allowed only when the candidate wrote it. */
const PRAISE =
  /\b(experienced|expert|expertise|skilled|seasoned|proven|strong|robust|scalable|seamless|high-quality|efficient|led|managed)\b/gi;
const FILLER = new Set('a an the with in on using utilizing by for to of and'.split(' '));
const PLACEHOLDER = /\[[^\]]*\]/g;

/**
 * Keeps only suggestions that quote the resume and do not add facts to it. The prompt asks for
 * this too, but a model does not always listen, and an invented skill in a resume hurts the user.
 */
export function keepHonest(
  suggestions: ResumeSuggestion[],
  resumeText: string,
): ResumeSuggestion[] {
  const taken: [start: number, end: number][] = [];
  const kept: ResumeSuggestion[] = [];
  for (const suggestion of suggestions) {
    const range = find(suggestion.original.trim().replace(BULLET, ''), resumeText);
    if (!range) continue;
    const original = resumeText.slice(...range);
    const improved = shareCredit(original, suggestion.improved.trim().replace(BULLET, ''));
    // A skill used in one job says nothing about another job, so a line about work may only name
    // what it names now. Lines above that, such as the summary, describe the whole resume.
    const isOverview = range[1] <= resumeText.search(WORK_HEADING);
    const known = new Set(words(isOverview ? resumeText : original));
    if (cutsSentence(resumeText, range)) continue;
    const overlaps = taken.some(([start, end]) => range[0] < end && start < range[1]);
    const unchanged = content(original) === content(improved);
    if (!improved || overlaps || unchanged || newFacts(improved, known).length > 0) continue;
    if (changesClaim(original, improved) || ABOUT_THE_JOB.test(improved)) continue;
    taken.push(range);
    kept.push({ original, improved, reason: suggestion.reason });
  }
  return kept;
}

/** Whether a number is gone, praise was added, or a modest claim ("helped", "basics") became a bigger one. */
function changesClaim(original: string, improved: string): boolean {
  const kept = new Set(words(improved));
  const numberGone = words(original).some((word) => /\d/.test(word) && !kept.has(word));
  const praise = (improved.match(PRAISE) ?? []).map((word) => word.toLowerCase());
  const bragging = praise.some((word) => !original.toLowerCase().includes(word));
  return bragging || numberGone || (MODEST.test(original) && !MODEST.test(improved));
}

/** Someone who "worked on a shop" did not say that they built all of it. */
function shareCredit(original: string, improved: string): string {
  if (!/^worked on\b/i.test(original)) return improved;
  return improved.replace(/^(built|developed|created|designed|made) (?=(an?|the) )/i, 'Worked on ');
}

/** Whether the quote is only a part of a sentence, so that replacing it would leave a broken rest. */
function cutsSentence(text: string, [start, end]: [number, number]): boolean {
  const goesOn = /^[^\S\n]*\n?[^\S\n]*\p{Ll}/u.test(text.slice(end));
  const startedBefore = /[\p{L},][^\S\n]*\n?[^\S\n]*$/u.test(text.slice(0, start));
  return goesOn || (startedBefore && /^\p{Ll}/u.test(text.slice(start)));
}

/** What a line says apart from its first verb and small words: "Added" to "Implemented" is no gain. */
const content = (line: string) =>
  words(line)
    .slice(1)
    .filter((word) => !FILLER.has(word))
    .join(' ');

/** Finds a quote, also when the line breaks or spaces differ, as they do in text from a PDF. */
function find(quote: string, text: string): [start: number, end: number] | null {
  if (quote.length < 10) return null;
  const pattern = quote
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const match = new RegExp(pattern).exec(text);
  return match && [match.index, match.index + match[0].length];
}

/** Numbers and names (Kafka, AWS, Node.js) that are not known. */
function newFacts(text: string, known: Set<string>): string[] {
  return text
    .replace(PLACEHOLDER, ' ')
    .split(/(?<=[.!?:])\s+/)
    .flatMap((sentence) =>
      (sentence.match(TOKEN) ?? []).filter((token, index) => {
        const isNumber = /\d/.test(token);
        const isName = index > 0 ? /[A-Z]/.test(token) : /.[A-Z]/.test(token);
        return (isNumber || isName) && !known.has(normalize(token));
      }),
    );
}

const TOKEN = /[\p{L}\p{N}][\p{L}\p{N}.+#]*/gu;
const normalize = (token: string) => token.toLowerCase().replace(/\.+$/, '');
const words = (text: string) => (text.match(TOKEN) ?? []).map(normalize);
