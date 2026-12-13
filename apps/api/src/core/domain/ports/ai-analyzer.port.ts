import type { Length, Tone } from '@jobpilot/shared';
import type { AnalysisResult } from '../entities/analysis';

export interface CoverLetterInput {
  resumeText: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  tone: Tone;
  length: Length;
  applicantName: string;
}

/** Both methods throw `AiError` when the provider fails or returns unusable output. */
export interface IAiAnalyzer {
  readonly modelName: string;
  analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult>;
  coverLetter(input: CoverLetterInput): Promise<string>;
}
