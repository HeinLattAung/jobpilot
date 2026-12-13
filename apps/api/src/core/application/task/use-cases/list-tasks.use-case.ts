import { Inject, Injectable } from '@nestjs/common';
import type { TaskView } from '@jobpilot/shared';
import type { ITaskRepository } from '../../../domain/repositories/task.repository';
import { toTaskView } from '../task-view';

@Injectable()
export class ListTasksUseCase {
  constructor(@Inject('ITaskRepository') private readonly tasks: ITaskRepository) {}

  async execute(userId: string): Promise<TaskView[]> {
    return (await this.tasks.list(userId)).map(toTaskView);
  }
}
