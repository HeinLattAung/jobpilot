import { Module } from '@nestjs/common';
import { ConditionalModule } from '@nestjs/config';
import { GenerateCoverLetterUseCase } from '../../core/application/analysis/use-cases/generate-cover-letter.use-case';
import { GetAnalysisUseCase } from '../../core/application/analysis/use-cases/get-analysis.use-case';
import { RequestAnalysisUseCase } from '../../core/application/analysis/use-cases/request-analysis.use-case';
import { BullMqQueueModule } from '../../core/infrastructure/queue/bullmq-queue.module';
import { InProcessQueueModule } from '../../core/infrastructure/queue/in-process-queue.module';
import { ProcessingModule } from '../../core/infrastructure/queue/processing.module';
import { AnalysisController } from './analysis.controller';

@Module({
  imports: [
    ProcessingModule,
    ConditionalModule.registerWhen(BullMqQueueModule, (env) => !!env.REDIS_URL, { debug: false }),
    ConditionalModule.registerWhen(InProcessQueueModule, (env) => !env.REDIS_URL, { debug: false }),
  ],
  controllers: [AnalysisController],
  providers: [GetAnalysisUseCase, RequestAnalysisUseCase, GenerateCoverLetterUseCase],
  exports: [ProcessingModule, RequestAnalysisUseCase],
})
export class AnalysisModule {}
