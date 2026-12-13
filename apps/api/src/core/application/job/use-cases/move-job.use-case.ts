import { Inject, Injectable } from '@nestjs/common';
import type { JobDetail, MoveJobInput } from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import { planMove } from '../../../domain/services/plan-move';
import { jobNotFound, toJobDetail } from '../job-view';

@Injectable()
export class MoveJobUseCase {
  constructor(@Inject('IJobRepository') private readonly jobs: IJobRepository) {}

  async execute(userId: string, jobId: string, target: MoveJobInput): Promise<JobDetail> {
    const moved = await this.jobs.move(userId, jobId, target.status, (job, column) => {
      const plan = planMove(job, column, target, new Date());
      if (!plan) {
        throw new AppBadRequestException(
          ErrorCode.VALIDATION_ERROR,
          'The board has changed — refresh and try again',
        );
      }
      return plan;
    });
    if (!moved) throw jobNotFound();
    return toJobDetail(moved);
  }
}
