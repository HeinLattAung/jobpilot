import type { ResumeSuggestion } from '@jobpilot/shared';
import type { ResumeReview } from '../entities/resume-review';

export interface IResumeReviewRepository {
  /** Null when there is none, or the job belongs to another user. */
  find(userId: string, jobId: string): Promise<ResumeReview | null>;
  /** Creates the job's review or replaces it. */
  save(jobId: string, resumeId: string, suggestions: ResumeSuggestion[]): Promise<ResumeReview>;
}
