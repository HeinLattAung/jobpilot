import { Module } from '@nestjs/common';
import { SearchJobsUseCase } from '../../core/application/job-search/use-cases/search-jobs.use-case';
import { ArbeitnowAdapter } from '../../core/infrastructure/job-sources/arbeitnow.adapter';
import { CachedJobSource } from '../../core/infrastructure/job-sources/cached-job-source';
import { HimalayasAdapter } from '../../core/infrastructure/job-sources/himalayas.adapter';
import { JobicyAdapter } from '../../core/infrastructure/job-sources/jobicy.adapter';
import { JobSearchController } from './job-search.controller';

@Module({
  controllers: [JobSearchController],
  providers: [
    {
      provide: 'IJobSources',
      useFactory: () => [
        new CachedJobSource(new HimalayasAdapter()),
        new CachedJobSource(new JobicyAdapter()),
        // Keeps its own list of jobs for an hour.
        new ArbeitnowAdapter(),
      ],
    },
    SearchJobsUseCase,
  ],
})
export class JobSearchModule {}
