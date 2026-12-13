import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { FailAnalysisUseCase } from '../../application/analysis/use-cases/fail-analysis.use-case';
import { ProcessAnalysisUseCase } from '../../application/analysis/use-cases/process-analysis.use-case';
import { ANALYSIS_ATTEMPTS } from '../../domain/ports/analysis-queue.port';
import { ANALYSIS_QUEUE, type AnalysisJobData } from './bullmq-analysis-queue.adapter';

@Processor(ANALYSIS_QUEUE, {
  // Stay inside the AI provider's free-tier rate limit.
  limiter: { max: 10, duration: 60_000 },
  // Poll Redis less often while idle, to stay inside Upstash's free command limit.
  drainDelay: 30,
  stalledInterval: 300_000,
})
export class AnalysisProcessor extends WorkerHost {
  private readonly logger = new Logger(AnalysisProcessor.name);

  constructor(
    private readonly processAnalysis: ProcessAnalysisUseCase,
    private readonly failAnalysis: FailAnalysisUseCase,
  ) {
    super();
  }

  async process(job: Job<AnalysisJobData>): Promise<void> {
    const isLastAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? ANALYSIS_ATTEMPTS);
    await this.processAnalysis.execute(job.data.analysisId, isLastAttempt);
  }

  /**
   * `process` normally saves the last failure itself. This covers work that stopped without it:
   * the server was killed more than once during the job, or the database was unreachable.
   */
  @OnWorkerEvent('failed')
  async onFailed(job: Job<AnalysisJobData> | undefined, error: Error): Promise<void> {
    // Without a finish time the queue will try again.
    if (!job?.finishedOn) return;
    this.logger.error(`Analysis ${job.data.analysisId} gave up: ${error.message}`);
    await this.failAnalysis
      .execute(job.data.analysisId)
      .catch((cause: unknown) => this.logger.error('Could not save the failure', cause));
  }

  @OnWorkerEvent('error')
  onError(error: Error): void {
    this.logger.warn(`Redis: ${error.message}`);
  }
}
