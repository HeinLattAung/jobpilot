import { Inject, Injectable, Logger } from '@nestjs/common';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { Analysis } from '../../../domain/entities/analysis';
import type { IAnalysisQueue } from '../../../domain/ports/analysis-queue.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { jobNotFound } from '../../job/job-view';

/** Queues an analysis: the first one, a retry after a failure, or a re-run with a new resume. */
@Injectable()
export class RequestAnalysisUseCase {
  private readonly logger = new Logger(RequestAnalysisUseCase.name);

  constructor(
    @Inject('IAnalysisRepository') private readonly analyses: IAnalysisRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAnalysisQueue') private readonly queue: IAnalysisQueue,
  ) {}

  async execute(userId: string, jobId: string): Promise<Analysis> {
    if (!(await this.analyses.findJob(userId, jobId))) throw jobNotFound();
    if (!(await this.resumes.findActive(userId))) {
      throw new AppBadRequestException(
        ErrorCode.NO_ACTIVE_RESUME,
        'Upload your resume to get an AI match score',
      );
    }

    const analysis = await this.analyses.request(jobId);
    try {
      await this.queue.enqueue(analysis.id);
      return analysis;
    } catch (error) {
      // The job itself is saved, so a queue problem becomes a failed analysis the user can retry.
      this.logger.error('Could not queue the analysis', error);
      const message = 'Could not start the analysis, please try again';
      await this.analyses.fail(analysis.id, message);
      return { ...analysis, status: 'FAILED', error: message };
    }
  }
}
