import { Injectable } from '@nestjs/common';
import type { JobStatus, ListJobsQuery } from '@jobpilot/shared';
import type { Prisma } from '@prisma/client';
import type {
  Job,
  JobChanges,
  JobSummary,
  JobWithHistory,
  NewJob,
} from '../../domain/entities/job';
import type { IJobRepository } from '../../domain/repositories/job.repository';
import type { CardPosition, MovePlan } from '../../domain/services/plan-move';
import { PrismaService } from '../prisma/prisma.service';

const ANALYSIS = { select: { status: true, matchScore: true } } as const;

const DETAILS = {
  analysis: ANALYSIS,
  history: {
    select: { from: true, to: true, changedAt: true },
    orderBy: { changedAt: 'desc' },
  },
} satisfies Prisma.JobInclude;

/** Two cards can share a position after simultaneous adds; the newer one is then shown first. */
const BOARD_ORDER = [
  { position: 'asc' },
  { createdAt: 'desc' },
  { id: 'asc' },
] satisfies Prisma.JobOrderByWithRelationInput[];

@Injectable()
export class PrismaJobRepository implements IJobRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string, { q, status }: ListJobsQuery): Promise<JobSummary[]> {
    // Prisma passes % and _ through to LIKE, where they are wildcards.
    const text = q && { contains: q.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' as const };
    return this.prisma.job.findMany({
      where: { userId, status, ...(text && { OR: [{ company: text }, { title: text }] }) },
      omit: { userId: true, description: true, notes: true },
      include: { analysis: ANALYSIS },
      orderBy: [{ status: 'asc' }, ...BOARD_ORDER],
    });
  }

  findById(userId: string, jobId: string): Promise<JobWithHistory | null> {
    return this.prisma.job.findFirst({ where: { id: jobId, userId }, include: DETAILS });
  }

  async create(job: NewJob): Promise<JobWithHistory> {
    const { _min } = await this.prisma.job.aggregate({
      where: { userId: job.userId, status: job.status },
      _min: { position: true },
    });
    return this.prisma.job.create({
      data: {
        ...job,
        position: _min.position === null ? 0 : _min.position - 1,
        history: { create: { from: null, to: job.status } },
      },
      include: DETAILS,
    });
  }

  async update(userId: string, jobId: string, changes: JobChanges): Promise<JobWithHistory | null> {
    await this.prisma.job.updateMany({ where: { id: jobId, userId }, data: changes });
    return this.findById(userId, jobId);
  }

  async delete(userId: string, jobId: string): Promise<boolean> {
    const { count } = await this.prisma.job.deleteMany({ where: { id: jobId, userId } });
    return count === 1;
  }

  async move(
    userId: string,
    jobId: string,
    status: JobStatus,
    plan: (job: Job, column: CardPosition[]) => MovePlan,
  ): Promise<JobWithHistory | null> {
    const moved = await this.prisma.$transaction(
      async (tx) => {
        // One move at a time per user, so two quick drags cannot read the same old positions.
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR NO KEY UPDATE`;
        const job = await tx.job.findFirst({ where: { id: jobId, userId } });
        if (!job) return false;
        const column = await tx.job.findMany({
          where: { userId, status, id: { not: jobId } },
          select: { id: true, position: true },
          orderBy: BOARD_ORDER,
        });

        const { renumbered, ...changes } = plan(job, column);
        for (const { id, position } of renumbered) {
          await tx.job.update({ where: { id, userId }, data: { position } });
        }
        await tx.job.update({
          where: { id: jobId, userId },
          data: {
            ...changes,
            ...(job.status !== changes.status && {
              history: { create: { from: job.status, to: changes.status } },
            }),
          },
        });
        return true;
      },
      // Neon may need a few seconds to wake up.
      { maxWait: 10_000, timeout: 15_000 },
    );
    return moved ? this.findById(userId, jobId) : null;
  }
}
