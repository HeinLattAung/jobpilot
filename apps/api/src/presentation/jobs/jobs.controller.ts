import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { JobCard, JobDetail } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { NotForDemoGuard } from '../../common/guards/not-for-demo.guard';
import {
  CreateJobDto,
  ListJobsDto,
  MoveJobDto,
  UpdateJobDto,
} from '../../core/application/job/dtos/job.dto';
import { CreateJobUseCase } from '../../core/application/job/use-cases/create-job.use-case';
import { DeleteJobUseCase } from '../../core/application/job/use-cases/delete-job.use-case';
import { GetJobUseCase } from '../../core/application/job/use-cases/get-job.use-case';
import { ListJobsUseCase } from '../../core/application/job/use-cases/list-jobs.use-case';
import { MoveJobUseCase } from '../../core/application/job/use-cases/move-job.use-case';
import { UpdateJobUseCase } from '../../core/application/job/use-cases/update-job.use-case';

@ApiTags('jobs')
@ApiBearerAuth()
@Controller('jobs')
export class JobsController {
  constructor(
    private readonly createJob: CreateJobUseCase,
    private readonly listJobs: ListJobsUseCase,
    private readonly getJob: GetJobUseCase,
    private readonly updateJob: UpdateJobUseCase,
    private readonly moveJob: MoveJobUseCase,
    private readonly deleteJob: DeleteJobUseCase,
  ) {}

  /** Adding a job starts an AI analysis, so it gets a low limit. */
  @Post()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ResponseMessage('Job added')
  @ApiOperation({ summary: 'Add a job at the top of its column' })
  create(@AuthUser() user: CurrentUser, @Body() dto: CreateJobDto): Promise<JobDetail> {
    return this.createJob.execute(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List jobs in board order, optionally filtered' })
  list(@AuthUser() user: CurrentUser, @Query() query: ListJobsDto): Promise<JobCard[]> {
    return this.listJobs.execute(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a job with its status history' })
  get(@AuthUser() user: CurrentUser, @Param('id') id: string): Promise<JobDetail> {
    return this.getJob.execute(user.id, id);
  }

  @Patch(':id')
  @ResponseMessage('Job updated')
  @ApiOperation({ summary: 'Edit job fields or notes (use /move to change the status)' })
  update(
    @AuthUser() user: CurrentUser,
    @Param('id') id: string,
    @Body() dto: UpdateJobDto,
  ): Promise<JobDetail> {
    return this.updateJob.execute(user.id, id, dto);
  }

  @Patch(':id/move')
  @ResponseMessage('Job moved')
  @ApiOperation({ summary: 'Move a job to another column or place; with no neighbour, to the top' })
  move(
    @AuthUser() user: CurrentUser,
    @Param('id') id: string,
    @Body() dto: MoveJobDto,
  ): Promise<JobDetail> {
    return this.moveJob.execute(user.id, id, dto);
  }

  @Delete(':id')
  @UseGuards(NotForDemoGuard)
  @ResponseMessage('Job deleted')
  @ApiOperation({ summary: 'Delete a job with its analysis and history' })
  async remove(@AuthUser() user: CurrentUser, @Param('id') id: string): Promise<null> {
    await this.deleteJob.execute(user.id, id);
    return null;
  }
}
