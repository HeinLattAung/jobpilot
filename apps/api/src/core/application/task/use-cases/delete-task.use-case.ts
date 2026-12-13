import { Inject, Injectable } from '@nestjs/common';
import type { ITaskRepository } from '../../../domain/repositories/task.repository';
import { taskNotFound } from '../task-view';

@Injectable()
export class DeleteTaskUseCase {
  constructor(@Inject('ITaskRepository') private readonly tasks: ITaskRepository) {}

  async execute(userId: string, taskId: string): Promise<void> {
    if (!(await this.tasks.delete(userId, taskId))) throw taskNotFound();
  }
}
