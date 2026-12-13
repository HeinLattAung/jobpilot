import type { ResumeSuggestion } from '@jobpilot/shared';
import type { ResumeReview } from '../../src/core/domain/entities/resume-review';
import type { IResumeReviewRepository } from '../../src/core/domain/repositories/resume-review.repository';
import type { InMemoryJobRepository } from './in-memory-job.repository';

export const SUGGESTIONS: ResumeSuggestion[] = [
  { original: 'React developer.', improved: 'Developer who builds with React.', reason: 'React' },
];

export class InMemoryResumeReviewRepository implements IResumeReviewRepository {
  private readonly reviews = new Map<string, ResumeReview>();

  constructor(private readonly jobs: InMemoryJobRepository) {}

  async find(userId: string, jobId: string): Promise<ResumeReview | null> {
    const owned = await this.jobs.findById(userId, jobId);
    return owned ? (this.reviews.get(jobId) ?? null) : null;
  }

  async save(
    jobId: string,
    resumeId: string,
    suggestions: ResumeSuggestion[],
  ): Promise<ResumeReview> {
    const review = { resumeId, suggestions, createdAt: new Date() };
    this.reviews.set(jobId, review);
    return review;
  }
}
