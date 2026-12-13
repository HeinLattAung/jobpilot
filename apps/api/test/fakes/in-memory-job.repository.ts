import type { JobStatus, ListJobsQuery } from '@jobpilot/shared';
import type {
  Job,
  JobChanges,
  JobSummary,
  JobWithHistory,
  NewJob,
} from '../../src/core/domain/entities/job';
import type { IJobRepository } from '../../src/core/domain/repositories/job.repository';
import type { CardPosition, MovePlan } from '../../src/core/domain/services/plan-move';

export class InMemoryJobRepository implements IJobRepository {
  jobs: JobWithHistory[] = [];

  async list(userId: string, { q, status }: ListJobsQuery): Promise<JobSummary[]> {
    const text = q?.toLowerCase() ?? '';
    return this.jobs
      .filter((j) => j.userId === userId && (!status || j.status === status))
      .filter((j) => `${j.company}\n${j.title}`.toLowerCase().includes(text))
      .sort((a, b) => a.position - b.position);
  }

  async findById(userId: string, jobId: string): Promise<JobWithHistory | null> {
    return this.jobs.find((j) => j.id === jobId && j.userId === userId) ?? null;
  }

  async create(job: NewJob): Promise<JobWithHistory> {
    const positions = this.column(job.userId, job.status).map((c) => c.position);
    const now = new Date();
    const created: JobWithHistory = {
      id: `job-${this.jobs.length + 1}`,
      ...job,
      position: positions.length ? Math.min(...positions) - 1 : 0,
      notes: null,
      createdAt: now,
      updatedAt: now,
      analysis: null,
      history: [{ from: null, to: job.status, changedAt: now }],
    };
    this.jobs.push(created);
    return created;
  }

  async update(userId: string, jobId: string, changes: JobChanges): Promise<JobWithHistory | null> {
    const job = await this.findById(userId, jobId);
    const defined = Object.entries(changes).filter(([, value]) => value !== undefined);
    return job && Object.assign(job, Object.fromEntries(defined));
  }

  async delete(userId: string, jobId: string): Promise<boolean> {
    const before = this.jobs.length;
    this.jobs = this.jobs.filter((j) => j.id !== jobId || j.userId !== userId);
    return this.jobs.length < before;
  }

  async move(
    userId: string,
    jobId: string,
    status: JobStatus,
    plan: (job: Job, column: CardPosition[]) => MovePlan,
  ): Promise<JobWithHistory | null> {
    const job = await this.findById(userId, jobId);
    if (!job) return null;
    const column = this.column(userId, status).filter((c) => c.id !== jobId);
    const { renumbered, ...changes } = plan(job, column);
    for (const { id, position } of renumbered) {
      const other = this.jobs.find((j) => j.id === id);
      if (other) other.position = position;
    }
    if (job.status !== changes.status) {
      job.history.unshift({ from: job.status, to: changes.status, changedAt: new Date() });
    }
    return Object.assign(job, changes);
  }

  private column(userId: string, status: JobStatus): CardPosition[] {
    return this.jobs
      .filter((j) => j.userId === userId && j.status === status)
      .sort((a, b) => a.position - b.position)
      .map(({ id, position }) => ({ id, position }));
  }
}
