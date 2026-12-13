import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import type { CoverLetterOptions, CoverLetterResult } from '@jobpilot/shared';
import {
  AppBadRequestException,
  AppException,
  AppNotFoundException,
} from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import { AiError } from '../../../domain/errors/ai.error';
import type { CoverLetterInput, IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { jobNotFound } from '../../job/job-view';

/** Writes a letter and saves it on the job's analysis, replacing the previous one. */
@Injectable()
export class GenerateCoverLetterUseCase {
  private readonly logger = new Logger(GenerateCoverLetterUseCase.name);

  constructor(
    @Inject('IAnalysisRepository') private readonly analyses: IAnalysisRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
  ) {}

  async execute(
    userId: string,
    jobId: string,
    options: CoverLetterOptions,
  ): Promise<CoverLetterResult> {
    const job = await this.analyses.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    const resume = await this.resumes.findActive(userId);
    if (!resume) {
      throw new AppBadRequestException(
        ErrorCode.NO_ACTIVE_RESUME,
        'Upload your resume to write a cover letter',
      );
    }
    if (!job.analysis) {
      throw new AppNotFoundException(ErrorCode.ANALYSIS_NOT_FOUND, 'Analyze this job first');
    }

    const coverLetter = await this.write({
      resumeText: resume.text,
      jobTitle: job.title,
      company: job.company,
      jobDescription: job.description,
      applicantName: job.applicantName,
      tone: options.tone,
      length: options.length,
    });
    await this.analyses.saveCoverLetter(job.analysis.id, coverLetter, options);
    return { coverLetter };
  }

  private async write(input: CoverLetterInput): Promise<string> {
    try {
      return await this.ai.coverLetter(input);
    } catch (error) {
      if (!(error instanceof AiError)) throw error;
      this.logger.error('Cover letter failed', error.cause ?? error);
      throw error.reason === 'RATE_LIMITED'
        ? new AppException(ErrorCode.RATE_LIMITED, error.message, HttpStatus.TOO_MANY_REQUESTS)
        : new AppException(ErrorCode.AI_UNAVAILABLE, error.message, HttpStatus.SERVICE_UNAVAILABLE);
    }
  }
}
