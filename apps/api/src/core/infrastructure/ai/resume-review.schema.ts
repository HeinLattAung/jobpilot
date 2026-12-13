import type { ResumeSuggestion } from '@jobpilot/shared';
import { z } from 'zod';
import { parseJson } from './parse-json';

const MAX_SUGGESTIONS = 8;
const text = z.string().trim().min(1).max(1000);

const schema = z.object({
  suggestions: z
    .array(z.object({ original: text, improved: text, reason: text }))
    .transform((suggestions) => suggestions.slice(0, MAX_SUGGESTIONS)),
});

export const parseSuggestions = (answer: string): ResumeSuggestion[] =>
  parseJson(answer, schema).suggestions;
