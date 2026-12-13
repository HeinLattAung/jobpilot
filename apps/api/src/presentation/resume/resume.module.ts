import { Module } from '@nestjs/common';
import { GetActiveResumeUseCase } from '../../core/application/resume/use-cases/get-active-resume.use-case';
import { PasteResumeUseCase } from '../../core/application/resume/use-cases/paste-resume.use-case';
import { UploadResumeUseCase } from '../../core/application/resume/use-cases/upload-resume.use-case';
import { PdfParseAdapter } from '../../core/infrastructure/pdf/pdf-parse.adapter';
import { PrismaResumeRepository } from '../../core/infrastructure/repositories/prisma-resume.repository';
import { AuthModule } from '../auth/auth.module';
import { ResumeController } from './resume.controller';

@Module({
  imports: [AuthModule],
  controllers: [ResumeController],
  providers: [
    { provide: 'IResumeRepository', useClass: PrismaResumeRepository },
    { provide: 'IPdfParser', useClass: PdfParseAdapter },
    UploadResumeUseCase,
    PasteResumeUseCase,
    GetActiveResumeUseCase,
  ],
  exports: ['IResumeRepository'],
})
export class ResumeModule {}
