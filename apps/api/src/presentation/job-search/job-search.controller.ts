import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { JobSearchView } from '@jobpilot/shared';
import { SearchJobsDto } from '../../core/application/job-search/dtos/search-jobs.dto';
import { SearchJobsUseCase } from '../../core/application/job-search/use-cases/search-jobs.use-case';

@ApiTags('job search')
@ApiBearerAuth()
@Controller('job-search')
export class JobSearchController {
  constructor(private readonly searchJobs: SearchJobsUseCase) {}

  /** The job sites limit how often we may ask, so each visitor gets a limit too. */
  @Get()
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @ApiOperation({ summary: 'Search open jobs on job sites and company career pages' })
  search(@Query() { q, country }: SearchJobsDto): Promise<JobSearchView> {
    return this.searchJobs.execute(q, country);
  }
}
