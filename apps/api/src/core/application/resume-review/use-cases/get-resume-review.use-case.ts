import { Inject, Injectable } from '@nestjs/common';
import type { ResumeReviewView } from '@jobpilot/shared';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import type { IResumeReviewRepository } from '../../../domain/repositories/resume-review.repository';
import { jobNotFound } from '../../job/job-view';

@Injectable()
export class GetResumeReviewUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IResumeReviewRepository') private readonly reviews: IResumeReviewRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
  ) {}

  /** Null when no suggestions were written yet. */
  async execute(userId: string, jobId: string): Promise<ResumeReviewView | null> {
    const [job, review, resume] = await Promise.all([
      this.jobs.findJob(userId, jobId),
      this.reviews.find(userId, jobId),
      this.resumes.findActive(userId),
    ]);
    if (!job) throw jobNotFound();
    return (
      review && {
        suggestions: review.suggestions,
        outdated: review.resumeId !== resume?.id,
        createdAt: review.createdAt.toISOString(),
      }
    );
  }
}
