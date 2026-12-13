import { Inject, Injectable } from '@nestjs/common';
import type { JobDetail, UpdateJobInput } from '@jobpilot/shared';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { jobNotFound, toJobDetail } from '../job-view';

@Injectable()
export class UpdateJobUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, jobId: string, changes: UpdateJobInput): Promise<JobDetail> {
    const job = await this.jobs.update(userId, jobId, changes);
    if (!job) throw jobNotFound();
    return toJobDetail(job);
  }
}
