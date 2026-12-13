import { parseFeedback, parseQuestions } from './interview.schema';

const questions = (count: number, kind = 'TECHNICAL') =>
  JSON.stringify({
    questions: Array.from({ length: count }, (_, i) => ({ kind, text: ` Q${i} ` })),
  });
const feedback = { score: 7, strength: 'Good', improve: 'More', example: 'I did it' };
const review = (changes: object) => parseFeedback(JSON.stringify({ ...feedback, ...changes }));

describe('parseQuestions', () => {
  it('trims the text and keeps at most 8', () => {
    const parsed = parseQuestions(questions(12));
    expect(parsed).toHaveLength(8);
    expect(parsed[0]).toEqual({ kind: 'TECHNICAL', text: 'Q0' });
  });

  it('rejects too few questions and unknown kinds', () => {
    expect(() => parseQuestions(questions(2))).toThrow('questions');
    expect(() => parseQuestions(questions(8, 'RIDDLE'))).toThrow('kind');
  });
});

describe('parseFeedback', () => {
  it.each([
    [7, 7],
    ['8', 8],
    [14, 10],
    [0, 1],
    [6.6, 7],
  ])('turns the score %p into %p', (score, expected) => {
    expect(review({ score }).score).toBe(expected);
  });

  it('rejects incomplete feedback', () => {
    expect(() => review({ example: ' ' })).toThrow('example');
    expect(() => review({ score: null })).toThrow('score');
  });
});
