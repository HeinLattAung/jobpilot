import type { z } from 'zod';

/** Parses a model's JSON answer. Throws an Error that tells the model what was wrong with it. */
export function parseJson<T>(text: string, schema: z.ZodType<T>): T {
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  } catch {
    throw new Error('it was not valid JSON');
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    throw new Error(
      result.error.issues.map((i) => `${i.path.join('.') || 'answer'}: ${i.message}`).join('; '),
    );
  }
  return result.data;
}
