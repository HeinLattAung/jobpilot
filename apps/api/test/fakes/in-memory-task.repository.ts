import type { NewTask, Task, TaskChanges } from '../../src/core/domain/entities/task';
import type { ITaskRepository } from '../../src/core/domain/repositories/task.repository';
import type { InMemoryJobRepository } from './in-memory-job.repository';

export class InMemoryTaskRepository implements ITaskRepository {
  private tasks: Task[] = [];
  private nextId = 1;

  constructor(private readonly jobs: InMemoryJobRepository) {}

  async list(userId: string): Promise<Task[]> {
    const own = new Set(this.jobs.jobs.filter((j) => j.userId === userId).map((j) => j.id));
    return this.tasks
      .filter((task) => own.has(task.job.id))
      .sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity));
  }

  async find(userId: string, taskId: string): Promise<Task | null> {
    return (await this.list(userId)).find((task) => task.id === taskId) ?? null;
  }

  async count(jobId: string): Promise<number> {
    return this.tasks.filter((task) => task.job.id === jobId).length;
  }

  async create(jobId: string, task: NewTask): Promise<Task> {
    const job = this.jobs.jobs.find(({ id }) => id === jobId);
    if (!job) throw new Error(`No job ${jobId}`);
    const { id, company, title } = job;
    const created = {
      id: `t-${this.nextId++}`,
      ...task,
      done: false,
      job: { id, company, title },
    };
    this.tasks.push(created);
    return created;
  }

  async update(userId: string, taskId: string, changes: TaskChanges): Promise<Task | null> {
    const task = await this.find(userId, taskId);
    const defined = Object.entries(changes).filter(([, value]) => value !== undefined);
    return task && Object.assign(task, Object.fromEntries(defined));
  }

  async delete(userId: string, taskId: string): Promise<boolean> {
    const task = await this.find(userId, taskId);
    this.tasks = this.tasks.filter((other) => other !== task);
    return task !== null;
  }
}
