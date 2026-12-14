import type { CoverLetterOptions } from '@jobpilot/shared';
import type { Analysis, AnalysisResult } from '../entities/analysis';

export interface JobForAnalysis {
  company: string;
  title: string;
  description: string;
  applicantName: string;
  appliedAt: Date | null;
  analysis: Analysis | null;
}

export interface IAnalysisRepository {
  /** Null when the job does not exist or belongs to another user. */
  findJob(userId: string, jobId: string): Promise<JobForAnalysis | null>;
  /** Creates the job's analysis or resets it to PENDING. Earlier results and the letter are kept. */
  request(jobId: string): Promise<Analysis>;
  /** Marks it PROCESSING, counts the attempt and returns what to analyze; null if the job is gone. */
  start(analysisId: string): Promise<{ userId: string; jobDescription: string } | null>;
  complete(analysisId: string, result: AnalysisResult, model: string): Promise<void>;
  fail(analysisId: string, message: string): Promise<void>;
  saveCoverLetter(
    analysisId: string,
    coverLetter: string,
    options: CoverLetterOptions,
  ): Promise<void>;
}
