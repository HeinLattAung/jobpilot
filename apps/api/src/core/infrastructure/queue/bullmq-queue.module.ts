import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';
import type { Env } from '../../../common/config/env.validation';
import { AnalysisProcessor } from './analysis.processor';
import { ANALYSIS_QUEUE, BullMqAnalysisQueueAdapter } from './bullmq-analysis-queue.adapter';
import { ProcessingModule } from './processing.module';

@Module({
  imports: [
    ProcessingModule,
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        connection: new IORedis(config.getOrThrow('REDIS_URL', { infer: true }), {
          maxRetriesPerRequest: null,
          enableReadyCheck: false,
        }),
      }),
    }),
    BullModule.registerQueue({ name: ANALYSIS_QUEUE }),
  ],
  providers: [
    AnalysisProcessor,
    { provide: 'IAnalysisQueue', useClass: BullMqAnalysisQueueAdapter },
  ],
  exports: ['IAnalysisQueue'],
})
export class BullMqQueueModule {}
