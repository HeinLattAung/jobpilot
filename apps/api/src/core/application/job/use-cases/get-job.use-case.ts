import { Inject, Injectable } from '@nestjs/common';
import type { JobDetail } from '@jobpilot/shared';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { jobNotFound, toJobDetail } from '../job-view';

@Injectable()
export class GetJobUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, jobId: string): Promise<JobDetail> {
    const job = await this.jobs.findById(userId, jobId);
    if (!job) throw jobNotFound();
    return toJobDetail(job);
  }
}
