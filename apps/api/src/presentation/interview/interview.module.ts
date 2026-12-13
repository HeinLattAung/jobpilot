import { Module } from '@nestjs/common';
import { AnswerQuestionUseCase } from '../../core/application/interview/use-cases/answer-question.use-case';
import { GetInterviewUseCase } from '../../core/application/interview/use-cases/get-interview.use-case';
import { WriteQuestionsUseCase } from '../../core/application/interview/use-cases/write-questions.use-case';
import { ProcessingModule } from '../../core/infrastructure/queue/processing.module';
import { PrismaInterviewRepository } from '../../core/infrastructure/repositories/prisma-interview.repository';
import { AiUsageController } from './ai-usage.controller';
import { InterviewController } from './interview.controller';

@Module({
  imports: [ProcessingModule],
  controllers: [InterviewController, AiUsageController],
  providers: [
    { provide: 'IInterviewRepository', useClass: PrismaInterviewRepository },
    GetInterviewUseCase,
    WriteQuestionsUseCase,
    AnswerQuestionUseCase,
  ],
})
export class InterviewModule {}
