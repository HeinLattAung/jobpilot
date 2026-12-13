import { Inject, Injectable } from '@nestjs/common';
import type { AnalysisView } from '@jobpilot/shared';
import { AppNotFoundException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import { jobNotFound } from '../../job/job-view';
import { toAnalysisView } from '../analysis-view';

@Injectable()
export class GetAnalysisUseCase {
  constructor(@Inject('IAnalysisRepository') private readonly analyses: IAnalysisRepository) {}

  async execute(userId: string, jobId: string): Promise<AnalysisView> {
    const job = await this.analyses.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    if (!job.analysis) {
      throw new AppNotFoundException(
        ErrorCode.ANALYSIS_NOT_FOUND,
        'This job has not been analyzed yet',
      );
    }
    return toAnalysisView(job.analysis);
  }
}
