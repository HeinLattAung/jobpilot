import { Inject, Injectable } from '@nestjs/common';
import { calendarFile, TaskKind } from '@jobpilot/shared';
import { AppNotFoundException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { ICalendarFeedRepository } from '../../../domain/repositories/calendar-feed.repository';
import type { ITaskRepository } from '../../../domain/repositories/task.repository';
import { toTaskView } from '../../task/task-view';

/** The file a calendar app downloads again and again. The secret in the link is the only key. */
@Injectable()
export class ReadCalendarFeedUseCase {
  constructor(
    @Inject('ICalendarFeedRepository') private readonly feeds: ICalendarFeedRepository,
    @Inject('ITaskRepository') private readonly tasks: ITaskRepository,
  ) {}

  async execute(token: string): Promise<string> {
    const userId = await this.feeds.findUserId(token);
    if (!userId) {
      throw new AppNotFoundException(ErrorCode.NOT_FOUND, 'This calendar link was turned off');
    }
    const tasks = await this.tasks.list(userId);
    // A finished to-do leaves the calendar; a past interview stays as a record.
    return calendarFile(
      tasks.filter((task) => !task.done || task.kind === TaskKind.INTERVIEW).map(toTaskView),
    );
  }
}
