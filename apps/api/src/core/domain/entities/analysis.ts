import type { AnalysisStatus, Length, Tone } from '@jobpilot/shared';

/** What the AI returns for one resume and job description, after validation. */
export interface AnalysisResult {
  requiredSkills: string[];
  niceToHave: string[];
  matchedSkills: string[];
  missingSkills: string[];
  /** Integer 0-100. */
  matchScore: number;
  /** Exactly 3. */
  tips: string[];
}

export interface Analysis extends Omit<AnalysisResult, 'matchScore'> {
  id: string;
  status: AnalysisStatus;
  matchScore: number | null;
  coverLetter: string | null;
  coverLetterTone: Tone | null;
  coverLetterLength: Length | null;
  error: string | null;
  updatedAt: Date;
}
