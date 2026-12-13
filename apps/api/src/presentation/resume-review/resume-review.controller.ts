import { Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { ResumeReviewView } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { GetResumeReviewUseCase } from '../../core/application/resume-review/use-cases/get-resume-review.use-case';
import { ReviewResumeUseCase } from '../../core/application/resume-review/use-cases/review-resume.use-case';

@ApiTags('resume-review')
@ApiBearerAuth()
@Controller('jobs/:id/resume-review')
export class ResumeReviewController {
  constructor(
    private readonly getReview: GetResumeReviewUseCase,
    private readonly reviewResume: ReviewResumeUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Suggested resume changes for this job; null before the first time' })
  get(@AuthUser() user: CurrentUser, @Param('id') jobId: string): Promise<ResumeReviewView | null> {
    return this.getReview.execute(user.id, jobId);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage('Suggestions ready')
  @ApiOperation({ summary: 'Suggest changes to the active resume; replaces earlier ones' })
  write(@AuthUser() user: CurrentUser, @Param('id') jobId: string): Promise<ResumeReviewView> {
    return this.reviewResume.execute(user.id, jobId);
  }
}
