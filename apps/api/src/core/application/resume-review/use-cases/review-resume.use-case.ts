import { Inject, Injectable } from '@nestjs/common';
import type { ResumeReviewView } from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import type { IResumeReviewRepository } from '../../../domain/repositories/resume-review.repository';
import { AiQuotaService } from '../../ai-quota/ai-quota.service';
import { jobNotFound } from '../../job/job-view';

/** Suggests better wording for lines of the active resume, for one job. */
@Injectable()
export class ReviewResumeUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IResumeReviewRepository') private readonly reviews: IResumeReviewRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
    private readonly quota: AiQuotaService,
  ) {}

  async execute(userId: string, jobId: string): Promise<ResumeReviewView> {
    const job = await this.jobs.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    const resume = await this.resumes.findActive(userId);
    if (!resume) {
      throw new AppBadRequestException(
        ErrorCode.NO_ACTIVE_RESUME,
        'Upload your resume to get suggestions for it',
      );
    }
    const suggestions = await this.quota.run(userId, () =>
      this.ai.improveResume({
        resumeText: resume.text,
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.description,
      }),
    );
    const review = await this.reviews.save(jobId, resume.id, suggestions);
    return {
      suggestions: review.suggestions,
      outdated: false,
      createdAt: review.createdAt.toISOString(),
    };
  }
}
