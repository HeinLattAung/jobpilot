import { z } from 'zod';
import { Length, Tone, type AnalysisStatus } from '../enums';

export interface AnalysisView {
  status: AnalysisStatus;
  matchScore: number | null;
  requiredSkills: string[];
  niceToHave: string[];
  matchedSkills: string[];
  missingSkills: string[];
  tips: string[];
  coverLetter: string | null;
  coverLetterTone: Tone | null;
  coverLetterLength: Length | null;
  /** Short message for the user, set when the status is FAILED. */
  error: string | null;
  updatedAt: string;
}

export const coverLetterSchema = z.object({ tone: z.enum(Tone), length: z.enum(Length) });
export type CoverLetterOptions = z.infer<typeof coverLetterSchema>;

export interface CoverLetterResult {
  coverLetter: string;
}
