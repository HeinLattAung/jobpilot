import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AnalysisView, CoverLetterResult } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { toAnalysisView } from '../../core/application/analysis/analysis-view';
import { CoverLetterDto } from '../../core/application/analysis/dtos/cover-letter.dto';
import { GenerateCoverLetterUseCase } from '../../core/application/analysis/use-cases/generate-cover-letter.use-case';
import { GetAnalysisUseCase } from '../../core/application/analysis/use-cases/get-analysis.use-case';
import { RequestAnalysisUseCase } from '../../core/application/analysis/use-cases/request-analysis.use-case';

/** Each AI call costs free-tier quota, so these routes get a low limit. */
const AI_LIMIT = { default: { limit: 5, ttl: 60_000 } };

@ApiTags('analysis')
@ApiBearerAuth()
@Controller('jobs/:id')
export class AnalysisController {
  constructor(
    private readonly getAnalysis: GetAnalysisUseCase,
    private readonly requestAnalysis: RequestAnalysisUseCase,
    private readonly generateCoverLetter: GenerateCoverLetterUseCase,
  ) {}

  @Get('analysis')
  @ApiOperation({ summary: "Get a job's analysis; poll until the status is DONE or FAILED" })
  get(@AuthUser() user: CurrentUser, @Param('id') jobId: string): Promise<AnalysisView> {
    return this.getAnalysis.execute(user.id, jobId);
  }

  @Post('analysis')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle(AI_LIMIT)
  @ResponseMessage('Analysis started')
  @ApiOperation({ summary: 'Start, retry or repeat the analysis with the active resume' })
  async request(@AuthUser() user: CurrentUser, @Param('id') jobId: string): Promise<AnalysisView> {
    return toAnalysisView(await this.requestAnalysis.execute(user.id, jobId));
  }

  @Post('cover-letter')
  @HttpCode(HttpStatus.OK)
  @Throttle(AI_LIMIT)
  @ResponseMessage('Cover letter ready')
  @ApiOperation({ summary: 'Write a cover letter; replaces the previous one' })
  coverLetter(
    @AuthUser() user: CurrentUser,
    @Param('id') jobId: string,
    @Body() dto: CoverLetterDto,
  ): Promise<CoverLetterResult> {
    return this.generateCoverLetter.execute(user.id, jobId, dto);
  }
}
