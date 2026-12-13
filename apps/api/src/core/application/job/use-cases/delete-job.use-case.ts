import { Inject, Injectable } from '@nestjs/common';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { jobNotFound } from '../job-view';

@Injectable()
export class DeleteJobUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, jobId: string): Promise<void> {
    if (!(await this.jobs.delete(userId, jobId))) throw jobNotFound();
  }
}
