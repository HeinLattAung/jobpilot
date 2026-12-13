import type { JobStatus, ListJobsQuery } from '@jobpilot/shared';
import type { Job, JobChanges, JobSummary, JobWithHistory, NewJob } from '../entities/job';
import type { CardPosition, MovePlan } from '../services/plan-move';

/** Every method takes the user id, and behaves as "not found" for another user's job. */
export interface IJobRepository {
  /** In board order: by position within each column. */
  list(userId: string, query: ListJobsQuery): Promise<JobSummary[]>;
  findById(userId: string, jobId: string): Promise<JobWithHistory | null>;
  /** Adds the job at the top of its column, together with its first history entry. */
  create(job: NewJob): Promise<JobWithHistory>;
  update(userId: string, jobId: string, changes: JobChanges): Promise<JobWithHistory | null>;
  delete(userId: string, jobId: string): Promise<boolean>;
  /**
   * Loads the job and the target column (without the job), applies the plan and records a history
   * entry if the status changed. All in one transaction; if `plan` throws, nothing is saved.
   */
  move(
    userId: string,
    jobId: string,
    status: JobStatus,
    plan: (job: Job, column: CardPosition[]) => MovePlan,
  ): Promise<JobWithHistory | null>;
}
