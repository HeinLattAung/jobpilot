import { Inject, Injectable } from '@nestjs/common';
import { TaskKind, type TaskView, type UpdateTaskInput } from '@jobpilot/shared';
import type { ITaskRepository } from '../../../domain/repositories/task.repository';
import { interviewNeedsTime, taskNotFound, toTaskView } from '../task-view';

@Injectable()
export class UpdateTaskUseCase {
  constructor(@Inject('ITaskRepository') private readonly tasks: ITaskRepository) {}

  async execute(
    userId: string,
    taskId: string,
    { title, dueAt, done }: UpdateTaskInput,
  ): Promise<TaskView> {
    if (dueAt === null) {
      const task = await this.tasks.find(userId, taskId);
      if (task?.kind === TaskKind.INTERVIEW) throw interviewNeedsTime();
    }
    const updated = await this.tasks.update(userId, taskId, {
      title,
      dueAt: dueAt ? new Date(dueAt) : (dueAt as null | undefined),
      done,
    });
    if (!updated) throw taskNotFound();
    return toTaskView(updated);
  }
}
