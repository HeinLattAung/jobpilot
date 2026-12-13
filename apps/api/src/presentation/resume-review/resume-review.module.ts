import { Module } from '@nestjs/common';
import { GetResumeReviewUseCase } from '../../core/application/resume-review/use-cases/get-resume-review.use-case';
import { ReviewResumeUseCase } from '../../core/application/resume-review/use-cases/review-resume.use-case';
import { ProcessingModule } from '../../core/infrastructure/queue/processing.module';
import { PrismaResumeReviewRepository } from '../../core/infrastructure/repositories/prisma-resume-review.repository';
import { ResumeReviewController } from './resume-review.controller';

@Module({
  imports: [ProcessingModule],
  controllers: [ResumeReviewController],
  providers: [
    { provide: 'IResumeReviewRepository', useClass: PrismaResumeReviewRepository },
    GetResumeReviewUseCase,
    ReviewResumeUseCase,
  ],
})
export class ResumeReviewModule {}
