import { z } from 'zod';
import type { AnalysisResult } from '../../domain/entities/analysis';

const SKILL_MAX_CHARS = 60;
const TIP_MAX_CHARS = 300;

const key = (skill: string) => skill.toLowerCase();

const skills = (max: number) =>
  z.array(z.string()).transform((items) => {
    const unique = new Map<string, string>();
    for (const item of items) {
      const skill = item.trim().slice(0, SKILL_MAX_CHARS);
      if (skill && !unique.has(key(skill))) unique.set(key(skill), skill);
    }
    return [...unique.values()].slice(0, max);
  });

const analysisSchema = z
  .object({
    requiredSkills: skills(12),
    niceToHave: skills(8),
    matchedSkills: skills(20),
    missingSkills: skills(12),
    // Models sometimes return "82" or 82.5. Not z.coerce, which would turn null into 0.
    matchScore: z
      .union([z.number(), z.string().regex(/^\s*-?\d+(\.\d+)?\s*%?\s*$/)])
      .transform((v) => Math.round(Math.min(100, Math.max(0, parseFloat(String(v)))))),
    tips: z
      .array(z.string().trim().min(1))
      .length(3, 'tips must have exactly 3 items')
      .transform((tips) => tips.map((tip) => tip.slice(0, TIP_MAX_CHARS))),
  })
  .transform((result) => {
    const matched = new Set(result.matchedSkills.map(key));
    return { ...result, missingSkills: result.missingSkills.filter((s) => !matched.has(key(s))) };
  });

/** Parses and cleans the model's answer. Throws an Error that says what was wrong with it. */
export function parseAnalysis(text: string): AnalysisResult {
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, ''));
  } catch {
    throw new Error('it was not valid JSON');
  }
  const result = analysisSchema.safeParse(json);
  if (!result.success) {
    throw new Error(
      result.error.issues.map((i) => `${i.path.join('.') || 'answer'}: ${i.message}`).join('; '),
    );
  }
  return result.data;
}
