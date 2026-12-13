import { z } from 'zod';
import { TaskKind } from '../enums';

export const TASK_LIMITS = { title: 200, perJob: 50 } as const;

/** An exact moment in UTC. A to-do for a whole day uses midnight UTC of that day. */
const dueAt = z.iso.datetime('Choose a date').nullable();

export const createTaskSchema = z
  .object({
    kind: z.enum(TaskKind),
    title: z.string().trim().min(1, 'Write what it is').max(TASK_LIMITS.title),
    dueAt,
  })
  .refine(({ kind, dueAt }) => kind === TaskKind.TODO || dueAt !== null, {
    path: ['dueAt'],
    error: 'Choose the date and time of the interview',
  });
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export interface UpdateTaskInput {
  title?: string;
  dueAt?: string | null;
  done?: boolean;
}

/** A to-do or an interview that belongs to a job. Dates are ISO 8601 strings. */
export interface TaskView {
  id: string;
  kind: TaskKind;
  title: string;
  dueAt: string | null;
  done: boolean;
  job: { id: string; company: string; title: string };
}
