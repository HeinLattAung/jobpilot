import { Module } from '@nestjs/common';
import { ResumeModule } from '../../../presentation/resume/resume.module';
import { FailAnalysisUseCase } from '../../application/analysis/use-cases/fail-analysis.use-case';
import { ProcessAnalysisUseCase } from '../../application/analysis/use-cases/process-analysis.use-case';
import { AiModule } from '../ai/ai.module';
import { PrismaAnalysisRepository } from '../repositories/prisma-analysis.repository';

/** What a queue needs to run an analysis; shared by both queue modules and AnalysisModule. */
@Module({
  imports: [AiModule, ResumeModule],
  providers: [
    { provide: 'IAnalysisRepository', useClass: PrismaAnalysisRepository },
    ProcessAnalysisUseCase,
    FailAnalysisUseCase,
  ],
  exports: [
    AiModule,
    ResumeModule,
    'IAnalysisRepository',
    ProcessAnalysisUseCase,
    FailAnalysisUseCase,
  ],
})
export class ProcessingModule {}
