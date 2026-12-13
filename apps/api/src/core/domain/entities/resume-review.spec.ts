import { keepHonest } from './resume-review';

const RESUME = `Ada Lovelace
Web developer who likes useful things.

EXPERIENCE
- Added product search and improved
  page speed on mobile.
• Built an online shop with React and Node.js (Express).
Cut costs by 20%. Skills: PostgreSQL, Docker (basics)
Helped the team with code reviews.`;
const reason = 'because';
const check = (original: string, improved: string) =>
  keepHonest([{ original, improved, reason }], RESUME);
const SEARCH = 'Added product search and improved page speed on mobile.';

describe('keepHonest', () => {
  it('finds the line despite bullets and line breaks, and returns it as it is in the resume', () => {
    expect(check(`- ${SEARCH}`, '- Made mobile pages faster and added product search.')).toEqual([
      {
        original: 'Added product search and improved\n  page speed on mobile.',
        improved: 'Made mobile pages faster and added product search.',
        reason,
      },
    ]);
  });

  it('allows placeholders, and facts from the whole resume in the summary only', () => {
    expect(check(SEARCH, 'Added product search [how much faster in 2024].')).toHaveLength(1);
    const summary = 'Web developer who likes useful things.';
    expect(check(summary, 'Web developer with React and PostgreSQL.')).toHaveLength(1);
    expect(check(SEARCH, 'Added product search with PostgreSQL.')).toEqual([]);
  });

  it.each([
    ['a new skill', SEARCH, 'Added product search with Kafka.'],
    ['a new abbreviation at the start', SEARCH, 'AWS product search and page speed.'],
    ['a new number', SEARCH, 'Added product search, 40% faster.'],
    ['a line that is not in the resume', 'Led a team of five people', 'Led a strong team.'],
    ['no real change', SEARCH, 'Added product search and improved page speed on mobile'],
    ['a lost number', 'Cut costs by 20%.', 'Cut costs a lot.'],
    ['a bigger claim', 'Helped the team with code reviews.', 'Led the code reviews.'],
    ['a lost "basics"', 'Skills: PostgreSQL, Docker (basics)', 'Skills: Docker, PostgreSQL'],
    ['a note about the job', SEARCH, 'Added product search, matching the requirement.'],
    ['only another verb', SEARCH, 'Implemented product search and improved page speed on mobile.'],
    ['praise', SEARCH, 'Added robust product search for mobile pages.'],
    ['half a sentence', 'Added product search and improved', 'Built the search'],
    ['an empty text', SEARCH, ' - '],
  ])('drops %s', (_name, original, improved) => {
    expect(check(original, improved)).toEqual([]);
  });

  it('does not turn "worked on" into "built"', () => {
    const resume = 'Worked on an online shop with React.';
    const improved = 'Built an online shop with React for [who].';
    expect(keepHonest([{ original: resume, improved, reason }], resume)[0]?.improved).toBe(
      'Worked on an online shop with React for [who].',
    );
  });

  it('keeps one suggestion per line', () => {
    const twice = [
      { original: SEARCH, improved: 'Made product search and page speed better.', reason },
      { original: SEARCH, improved: 'Made pages faster on mobile.', reason },
    ];
    expect(keepHonest(twice, RESUME)).toHaveLength(1);
  });
});
