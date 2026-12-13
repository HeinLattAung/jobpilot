import { JOB_STATUSES, JobStatus, type JobCard, type MoveJobInput } from '@jobpilot/shared';

export type Columns = Record<JobStatus, string[]>;

/** Card ids per column, in board order. */
export function toColumns(jobs: JobCard[]): Columns {
  const sorted = [...jobs].sort((a, b) => a.position - b.position);
  return Object.fromEntries(
    JOB_STATUSES.map((status) => [
      status,
      sorted.filter((job) => job.status === status).map((job) => job.id),
    ]),
  ) as Columns;
}

export function filterJobs(jobs: JobCard[], query: string): JobCard[] {
  const text = query.trim().toLowerCase();
  if (!text) return jobs;
  return jobs.filter(
    (job) => job.company.toLowerCase().includes(text) || job.title.toLowerCase().includes(text),
  );
}

/** What to tell the API about a dropped card: its column and the cards directly around it. */
export function dropTarget(columns: Columns, jobId: string): MoveJobInput | null {
  for (const status of JOB_STATUSES) {
    const index = columns[status].indexOf(jobId);
    if (index === -1) continue;
    return {
      status,
      afterId: columns[status][index - 1],
      beforeId: columns[status][index + 1],
    };
  }
  return null;
}

/** Predicts the server's result for the optimistic update (the API makes the real calculation). */
export function applyMove(jobs: JobCard[], jobId: string, target: MoveJobInput): JobCard[] {
  const positionOf = (id: string | undefined) => jobs.find((job) => job.id === id)?.position;
  const column = jobs
    .filter((job) => job.status === target.status && job.id !== jobId)
    .map((job) => job.position)
    .sort((a, b) => a - b);
  const anchor = positionOf(target.afterId);
  const above =
    anchor ?? column.filter((p) => p < (positionOf(target.beforeId) ?? -Infinity)).at(-1);
  const below =
    anchor === undefined
      ? (positionOf(target.beforeId) ?? column[0])
      : column.find((p) => p > anchor);

  let position = 0;
  if (above !== undefined && below !== undefined) position = (above + below) / 2;
  else if (above !== undefined) position = above + 1;
  else if (below !== undefined) position = below - 1;

  return jobs.map((job) =>
    job.id === jobId
      ? {
          ...job,
          status: target.status,
          position,
          appliedAt:
            job.appliedAt ??
            (target.status === JobStatus.APPLIED ? new Date().toISOString() : null),
        }
      : job,
  );
}
