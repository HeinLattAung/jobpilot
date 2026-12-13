import type { JobStatus } from '@jobpilot/shared';

export interface JobFacts {
  status: JobStatus;
  appliedAt: Date | null;
  /** Every status the job has ever had. */
  reached: JobStatus[];
  /** Empty unless the analysis is DONE. */
  missingSkills: string[];
}

export interface IStatsRepository {
  jobFacts(userId: string): Promise<JobFacts[]>;
}
