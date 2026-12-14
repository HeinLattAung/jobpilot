import { matchScore } from './search-match';

describe('matchScore', () => {
  it('finds whole words and their plural', () => {
    expect(matchScore('hotel', 'Laguna Resorts & Hotels')).toBe(1);
    expect(matchScore('hotels', 'Hotel Manager')).toBe(1);
    expect(matchScore('java', 'JavaScript Developer')).toBe(0);
    expect(matchScore('c#', 'C# Developer')).toBe(1);
    expect(matchScore('node', 'Node.js Developer')).toBe(1);
  });

  it('finds words written together or apart', () => {
    expect(matchScore('frontend developer', 'Front-End Developer')).toBe(1);
    expect(matchScore('front end', 'Frontend Engineer')).toBe(1);
    expect(matchScore('nodejs', 'Node.js Developer')).toBe(1);
  });

  it('treats developer and engineer as the same role', () => {
    expect(matchScore('react developer', 'React Engineer')).toBe(1);
  });

  it('counts the words that are found, without filler', () => {
    expect(matchScore('data analyst', 'Data Engineer')).toBe(0.5);
    expect(matchScore('jobs in hotel', 'Hotel Manager')).toBe(1);
    expect(matchScore('โรงแรม', 'ผู้จัดการโรงแรม')).toBe(1);
  });
});
