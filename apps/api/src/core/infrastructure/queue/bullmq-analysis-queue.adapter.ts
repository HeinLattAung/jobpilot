import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import {
  ANALYSIS_ATTEMPTS,
  ANALYSIS_RETRY_DELAY_MS,
  type IAnalysisQueue,
} from '../../domain/ports/analysis-queue.port';

export const ANALYSIS_QUEUE = 'analysis';
const ADD_TIMEOUT_MS = 5000;

export interface AnalysisJobData {
  analysisId: string;
}

@Injectable()
export class BullMqAnalysisQueueAdapter implements IAnalysisQueue {
  constructor(@InjectQueue(ANALYSIS_QUEUE) private readonly queue: Queue<AnalysisJobData>) {}

  async enqueue(analysisId: string): Promise<void> {
    const added = this.queue.add(
      'analyze',
      { analysisId },
      {
        jobId: analysisId,
        attempts: ANALYSIS_ATTEMPTS,
        backoff: { type: 'exponential', delay: ANALYSIS_RETRY_DELAY_MS },
        // BullMQ ignores a new job whose id it still keeps, so a kept failed job would block
        // "Retry". The error is stored on the Analysis row instead.
        removeOnComplete: true,
        removeOnFail: true,
      },
    );
    // While Redis is unreachable, add() waits forever instead of failing.
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Redis did not answer in time')), ADD_TIMEOUT_MS);
    });
    try {
      await Promise.race([added, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
