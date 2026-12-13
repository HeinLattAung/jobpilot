import type { JobCard, JobDetail } from '@jobpilot/shared';
import type { JobSummary, JobWithHistory } from '../../domain/entities/job';
import { toAnalysisView } from '../analysis/analysis-view';
import { AppNotFoundException } from '../../../common/errors/app.exception';
import { ErrorCode } from '../../../common/errors/error-codes';

export function toJobCard(job: JobSummary): JobCard {
  return {
    id: job.id,
    company: job.company,
    title: job.title,
    url: job.url,
    location: job.location,
    salary: job.salary,
    status: job.status,
    position: job.position,
    appliedAt: job.appliedAt?.toISOString() ?? null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    analysis: job.analysis && {
      status: job.analysis.status,
      matchScore: job.analysis.matchScore,
    },
  };
}

export function toJobDetail(job: JobWithHistory): JobDetail {
  return {
    ...toJobCard(job),
    analysis: job.analysis && toAnalysisView(job.analysis),
    description: job.description,
    notes: job.notes,
    history: job.history.map(({ from, to, changedAt }) => ({
      from,
      to,
      changedAt: changedAt.toISOString(),
    })),
  };
}

export function jobNotFound(): AppNotFoundException {
  return new AppNotFoundException(ErrorCode.JOB_NOT_FOUND, 'Job not found');
}
