import { parseAnalysis } from './analysis.schema';

const valid = {
  requiredSkills: ['React', ' react ', '', 'Go'],
  niceToHave: ['Docker'],
  matchedSkills: ['React'],
  missingSkills: ['Go', 'REACT'],
  matchScore: 82,
  tips: ['a', 'b', 'c'],
};
const parse = (changes: object = {}) => parseAnalysis(JSON.stringify({ ...valid, ...changes }));

describe('parseAnalysis', () => {
  it('trims, dedupes and removes matched skills from the missing ones', () => {
    expect(parse()).toEqual({
      requiredSkills: ['React', 'Go'],
      niceToHave: ['Docker'],
      matchedSkills: ['React'],
      missingSkills: ['Go'],
      matchScore: 82,
      tips: ['a', 'b', 'c'],
    });
  });

  it('accepts JSON wrapped in a markdown code block', () => {
    expect(parseAnalysis('```json\n' + JSON.stringify(valid) + '\n```').matchScore).toBe(82);
  });

  it.each([
    [140, 100],
    [-5, 0],
    [81.6, 82],
    ['73', 73],
  ])('turns the score %p into %p', (score, expected) => {
    expect(parse({ matchScore: score }).matchScore).toBe(expected);
  });

  it('caps long lists', () => {
    const many = Array.from({ length: 30 }, (_, i) => `Skill ${i}`);
    expect(parse({ requiredSkills: many }).requiredSkills).toHaveLength(12);
  });

  it('rejects unusable answers', () => {
    expect(() => parseAnalysis('Sure! Here is the analysis')).toThrow('not valid JSON');
    expect(() => parse({ tips: ['only one'] })).toThrow('tips');
    expect(() => parse({ matchedSkills: undefined })).toThrow('matchedSkills');
    expect(() => parse({ matchScore: null })).toThrow('matchScore');
    expect(() => parse({ matchScore: 'high' })).toThrow('matchScore');
  });
});
