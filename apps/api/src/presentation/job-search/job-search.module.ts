import { Module } from '@nestjs/common';
import { SearchJobsUseCase } from '../../core/application/job-search/use-cases/search-jobs.use-case';
import { ArbeitnowAdapter } from '../../core/infrastructure/job-sources/arbeitnow.adapter';
import { CachedJobSource } from '../../core/infrastructure/job-sources/cached-job-source';
import { CompanySitesAdapter } from '../../core/infrastructure/job-sources/company-sites/company-sites.adapter';
import { GreenhousePages } from '../../core/infrastructure/job-sources/company-sites/greenhouse';
import { LeverPages } from '../../core/infrastructure/job-sources/company-sites/lever';
import { SmartRecruitersPages } from '../../core/infrastructure/job-sources/company-sites/smart-recruiters';
import { HimalayasAdapter } from '../../core/infrastructure/job-sources/himalayas.adapter';
import { JobicyAdapter } from '../../core/infrastructure/job-sources/jobicy.adapter';
import { RemotiveAdapter } from '../../core/infrastructure/job-sources/remotive.adapter';
import { JobSearchController } from './job-search.controller';

@Module({
  controllers: [JobSearchController],
  providers: [
    {
      provide: 'IJobSources',
      useFactory: () => [
        new CachedJobSource(new HimalayasAdapter()),
        new CachedJobSource(new JobicyAdapter()),
        new CachedJobSource(
          new CompanySitesAdapter([
            new SmartRecruitersPages(),
            new GreenhousePages(),
            new LeverPages(),
          ]),
        ),
        // These keep their own list of jobs.
        new ArbeitnowAdapter(),
        new RemotiveAdapter(),
      ],
    },
    SearchJobsUseCase,
  ],
})
export class JobSearchModule {}
