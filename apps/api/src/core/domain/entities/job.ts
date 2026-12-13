import type { AnalysisStatus, JobStatus } from '@jobpilot/shared';

export interface Job {
  id: string;
  userId: string;
  company: string;
  title: string;
  url: string | null;
  location: string | null;
  salary: string | null;
  description: string;
  status: JobStatus;
  position: number;
  notes: string | null;
  appliedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StatusChange {
  from: JobStatus | null;
  to: JobStatus;
  changedAt: Date;
}

interface WithAnalysisSummary {
  analysis: { status: AnalysisStatus; matchScore: number | null } | null;
}

/** What the board needs; the long text fields are left out. */
export type JobSummary = Omit<Job, 'userId' | 'description' | 'notes'> & WithAnalysisSummary;

export type JobWithHistory = Job & WithAnalysisSummary & { history: StatusChange[] };

export type NewJob = Pick<
  Job,
  'userId' | 'company' | 'title' | 'url' | 'location' | 'salary' | 'description' | 'status'
> & { appliedAt: Date | null };

export type JobChanges = Partial<
  Pick<Job, 'company' | 'title' | 'url' | 'location' | 'salary' | 'description' | 'notes'>
>;
