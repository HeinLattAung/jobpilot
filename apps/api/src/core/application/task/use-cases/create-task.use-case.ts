import { Inject, Injectable } from '@nestjs/common';
import { TASK_LIMITS, TaskKind, type CreateTaskInput, type TaskView } from '@jobpilot/shared';
import { AppBadRequestException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import type { ITaskRepository } from '../../../domain/repositories/task.repository';
import { jobNotFound } from '../../job/job-view';
import { interviewNeedsTime, toTaskView } from '../task-view';

@Injectable()
export class CreateTaskUseCase {
  constructor(
    @Inject('IJobRepository') private readonly jobs: IJobRepository,
    @Inject('ITaskRepository') private readonly tasks: ITaskRepository,
  ) {}

  async execute(
    userId: string,
    jobId: string,
    { kind, title, dueAt }: CreateTaskInput,
  ): Promise<TaskView> {
    if (kind === TaskKind.INTERVIEW && !dueAt) throw interviewNeedsTime();
    if (!(await this.jobs.findById(userId, jobId))) throw jobNotFound();
    if ((await this.tasks.count(jobId)) >= TASK_LIMITS.perJob) {
      throw new AppBadRequestException(
        ErrorCode.VALIDATION_ERROR,
        `A job can have ${TASK_LIMITS.perJob} to-dos and interviews. Delete one first.`,
      );
    }
    return toTaskView(
      await this.tasks.create(jobId, { kind, title, dueAt: dueAt ? new Date(dueAt) : null }),
    );
  }
}
