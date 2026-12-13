import type { NewTask, Task, TaskChanges } from '../entities/task';

/** Every method only sees tasks of jobs that belong to the given user. */
export interface ITaskRepository {
  /** By date, with undated tasks last. */
  list(userId: string): Promise<Task[]>;
  find(userId: string, taskId: string): Promise<Task | null>;
  count(jobId: string): Promise<number>;
  /** The caller has checked that the job belongs to the user. */
  create(jobId: string, task: NewTask): Promise<Task>;
  update(userId: string, taskId: string, changes: TaskChanges): Promise<Task | null>;
  delete(userId: string, taskId: string): Promise<boolean>;
}
