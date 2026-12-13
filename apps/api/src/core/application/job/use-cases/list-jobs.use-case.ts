import { Inject, Injectable } from '@nestjs/common';
import type { JobCard, ListJobsQuery } from '@jobpilot/shared';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { toJobCard } from '../job-view';

@Injectable()
export class ListJobsUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, query: ListJobsQuery): Promise<JobCard[]> {
    return (await this.jobs.list(userId, query)).map(toJobCard);
  }
}
