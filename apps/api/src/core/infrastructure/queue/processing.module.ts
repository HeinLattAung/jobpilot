import { Module } from '@nestjs/common';
import { ResumeModule } from '../../../presentation/resume/resume.module';
import { FailAnalysisUseCase } from '../../application/analysis/use-cases/fail-analysis.use-case';
import { ProcessAnalysisUseCase } from '../../application/analysis/use-cases/process-analysis.use-case';
import { AuthModule } from '../../../presentation/auth/auth.module';
import { AiQuotaService } from '../../application/ai-quota/ai-quota.service';
import { AiModule } from '../ai/ai.module';
import { PrismaAiUsageRepository } from '../repositories/prisma-ai-usage.repository';
import { PrismaAnalysisRepository } from '../repositories/prisma-analysis.repository';

/** What every AI feature needs: the AI, its daily limit, the resume and the analyses. */
@Module({
  imports: [AiModule, AuthModule, ResumeModule],
  providers: [
    { provide: 'IAnalysisRepository', useClass: PrismaAnalysisRepository },
    { provide: 'IAiUsageRepository', useClass: PrismaAiUsageRepository },
    AiQuotaService,
    ProcessAnalysisUseCase,
    FailAnalysisUseCase,
  ],
  exports: [
    AiModule,
    ResumeModule,
    'IAnalysisRepository',
    AiQuotaService,
    ProcessAnalysisUseCase,
    FailAnalysisUseCase,
  ],
})
export class ProcessingModule {}
