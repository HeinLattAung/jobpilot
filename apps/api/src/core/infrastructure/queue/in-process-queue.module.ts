import { setTimeout as sleep } from 'node:timers/promises';
import { Injectable, Logger, Module } from '@nestjs/common';
import { ProcessAnalysisUseCase } from '../../application/analysis/use-cases/process-analysis.use-case';
import {
  ANALYSIS_ATTEMPTS,
  ANALYSIS_RETRY_DELAY_MS,
  type IAnalysisQueue,
} from '../../domain/ports/analysis-queue.port';
import { ProcessingModule } from './processing.module';

/** For local development and tests without Redis. Waiting work is lost when the process stops. */
@Injectable()
export class InProcessAnalysisQueueAdapter implements IAnalysisQueue {
  private readonly logger = new Logger(InProcessAnalysisQueueAdapter.name);
  private readonly running = new Set<string>();

  constructor(private readonly processAnalysis: ProcessAnalysisUseCase) {}

  async enqueue(analysisId: string): Promise<void> {
    if (this.running.has(analysisId)) return;
    this.running.add(analysisId);
    void this.run(analysisId).finally(() => this.running.delete(analysisId));
  }

  private async run(analysisId: string): Promise<void> {
    for (let attempt = 1; attempt <= ANALYSIS_ATTEMPTS; attempt++) {
      try {
        await this.processAnalysis.execute(analysisId, attempt === ANALYSIS_ATTEMPTS);
        return;
      } catch (error) {
        this.logger.warn(`Attempt ${attempt} failed: ${(error as Error).message}`);
        if (attempt === ANALYSIS_ATTEMPTS) return;
        await sleep(ANALYSIS_RETRY_DELAY_MS * 2 ** (attempt - 1), undefined, { ref: false });
      }
    }
  }
}

@Module({
  imports: [ProcessingModule],
  providers: [{ provide: 'IAnalysisQueue', useClass: InProcessAnalysisQueueAdapter }],
  exports: ['IAnalysisQueue'],
})
export class InProcessQueueModule {}
