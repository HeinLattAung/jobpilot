import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { NewTask, Task, TaskChanges } from '../../domain/entities/task';
import type { ITaskRepository } from '../../domain/repositories/task.repository';
import { PrismaService } from '../prisma/prisma.service';

const WITH_JOB = {
  job: { select: { id: true, company: true, title: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { job: { userId } },
      include: WITH_JOB,
      orderBy: [{ dueAt: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }],
    });
  }

  find(userId: string, taskId: string): Promise<Task | null> {
    return this.prisma.task.findFirst({
      where: { id: taskId, job: { userId } },
      include: WITH_JOB,
    });
  }

  count(jobId: string): Promise<number> {
    return this.prisma.task.count({ where: { jobId } });
  }

  create(jobId: string, task: NewTask): Promise<Task> {
    return this.prisma.task.create({ data: { jobId, ...task }, include: WITH_JOB });
  }

  async update(userId: string, taskId: string, changes: TaskChanges): Promise<Task | null> {
    await this.prisma.task.updateMany({ where: { id: taskId, job: { userId } }, data: changes });
    return this.find(userId, taskId);
  }

  async delete(userId: string, taskId: string): Promise<boolean> {
    const { count } = await this.prisma.task.deleteMany({
      where: { id: taskId, job: { userId } },
    });
    return count === 1;
  }
}
