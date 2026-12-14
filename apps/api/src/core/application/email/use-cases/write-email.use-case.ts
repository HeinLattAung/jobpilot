import { Inject, Injectable } from '@nestjs/common';
import type { EmailInput, EmailView } from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { AiQuotaService } from '../../ai-quota/ai-quota.service';
import { jobNotFound } from '../../job/job-view';

const DAY_MS = 86_400_000;

/** Writes an email to the company. It is not saved and not sent: the user does that. */
@Injectable()
export class WriteEmailUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
    private readonly quota: AiQuotaService,
  ) {}

  async execute(userId: string, jobId: string, input: EmailInput): Promise<EmailView> {
    const job = await this.jobs.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    const resume = await this.resumes.findActive(userId);
    if (!resume) {
      throw new AppBadRequestException(
        ErrorCode.NO_ACTIVE_RESUME,
        'Upload your resume to write an email',
      );
    }
    const { kind, tone, notes, received } = input;
    return this.quota.run(userId, () =>
      this.ai.email({
        kind,
        tone,
        notes,
        received,
        resumeText: resume.text,
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.description,
        applicantName: job.applicantName,
        daysSinceApplied:
          job.appliedAt && Math.max(0, Math.floor((Date.now() - job.appliedAt.getTime()) / DAY_MS)),
      }),
    );
  }
}
