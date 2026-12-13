import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { InterviewQuestionView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { InterviewAnswerDto } from '../../core/application/interview/dtos/interview-answer.dto';
import { AnswerQuestionUseCase } from '../../core/application/interview/use-cases/answer-question.use-case';
import { GetInterviewUseCase } from '../../core/application/interview/use-cases/get-interview.use-case';
import { WriteQuestionsUseCase } from '../../core/application/interview/use-cases/write-questions.use-case';

@ApiTags('interview')
@ApiBearerAuth()
@Controller('jobs/:id/interview')
export class InterviewController {
  constructor(
    private readonly getInterview: GetInterviewUseCase,
    private readonly writeQuestions: WriteQuestionsUseCase,
    private readonly answerQuestion: AnswerQuestionUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Practice questions with all answers; empty before the first time' })
  get(@AuthUser() user: CurrentUser, @Param('id') jobId: string): Promise<InterviewQuestionView[]> {
    return this.getInterview.execute(user.id, jobId);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage('Questions ready')
  @ApiOperation({ summary: 'Write new questions; replaces the earlier ones and their answers' })
  write(
    @AuthUser() user: CurrentUser,
    @Param('id') jobId: string,
  ): Promise<InterviewQuestionView[]> {
    return this.writeQuestions.execute(user.id, jobId);
  }

  @Post(':questionId/answers')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ResponseMessage('Feedback ready')
  @ApiOperation({ summary: 'Answer a question and get feedback; returns the updated question' })
  answer(
    @AuthUser() user: CurrentUser,
    @Param('id') jobId: string,
    @Param('questionId') questionId: string,
    @Body() dto: InterviewAnswerDto,
  ): Promise<InterviewQuestionView> {
    return this.answerQuestion.execute(user.id, jobId, questionId, dto);
  }
}
