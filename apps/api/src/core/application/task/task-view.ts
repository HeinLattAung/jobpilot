import type { TaskView } from '@jobpilot/shared';
import { AppBadRequestException, AppNotFoundException } from '../../../common/errors/app.exception';
import { ErrorCode } from '../../../common/errors/error-codes';
import type { Task } from '../../domain/entities/task';

export function toTaskView({ id, kind, title, dueAt, done, job }: Task): TaskView {
  return {
    id,
    kind,
    title,
    dueAt: dueAt?.toISOString() ?? null,
    done,
    job: { id: job.id, company: job.company, title: job.title },
  };
}

export const taskNotFound = () =>
  new AppNotFoundException(ErrorCode.NOT_FOUND, 'This does not exist any more');

export const interviewNeedsTime = () =>
  new AppBadRequestException(
    ErrorCode.VALIDATION_ERROR,
    'Choose the date and time of the interview',
  );
