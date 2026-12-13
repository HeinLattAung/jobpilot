import { Inject, Injectable, Logger } from '@nestjs/common';
import { AiError } from '../../../domain/errors/ai.error';
import type { IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { AiQuotaService } from '../../ai-quota/ai-quota.service';

/**
 * Runs one attempt of a queued analysis. Throws when the queue should try again;
 * on the last attempt, or when a retry cannot help, it saves the failure instead.
 */
@Injectable()
export class ProcessAnalysisUseCase {
  private readonly logger = new Logger(ProcessAnalysisUseCase.name);

  constructor(
    @Inject('IAnalysisRepository') private readonly analyses: IAnalysisRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
    private readonly quota: AiQuotaService,
  ) {}

  async execute(analysisId: string, isLastAttempt: boolean): Promise<void> {
    let userId: string | undefined;
    try {
      const work = await this.analyses.start(analysisId);
      if (!work) return;
      userId = work.userId;
      const resume = await this.resumes.findActive(work.userId);
      if (!resume) {
        await this.analyses.fail(analysisId, 'Upload your resume to get an AI match score');
        return;
      }
      const result = await this.ai.analyze(resume.text, work.jobDescription);
      await this.analyses.complete(analysisId, result, this.ai.modelName);
    } catch (error) {
      const canRetry = !(error instanceof AiError) || error.retryable;
      if (canRetry && !isLastAttempt) throw error;
      const cause = error instanceof AiError ? (error.cause ?? error) : error;
      this.logger.error(`Analysis ${analysisId} failed`, cause);
      const message = error instanceof AiError ? error.message : 'The analysis failed';
      await this.analyses.fail(analysisId, message);
      if (userId) await this.quota.refund(userId);
    }
  }
}
