import { Inject, Injectable } from '@nestjs/common';
import { JobStatus, type CreateJobInput, type JobDetail } from '@jobpilot/shared';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { toJobDetail } from '../job-view';

@Injectable()
export class CreateJobUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, input: CreateJobInput): Promise<JobDetail> {
    const status = input.status ?? JobStatus.SAVED;
    const job = await this.jobs.create({
      userId,
      company: input.company,
      title: input.title,
      description: input.description,
      url: input.url ?? null,
      location: input.location ?? null,
      salary: input.salary ?? null,
      status,
      appliedAt: status === JobStatus.APPLIED ? new Date() : null,
    });
    return toJobDetail(job);
  }
}
