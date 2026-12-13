import { Inject, Injectable } from '@nestjs/common';
import { JobStatus, type CreateJobInput, type JobDetail } from '@jobpilot/shared';
import {
  AppException,
  AppForbiddenException,
  AppUnauthorizedException,
} from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IJobRepository } from '../../../domain/repositories/job.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { RequestAnalysisUseCase } from '../../analysis/use-cases/request-analysis.use-case';
import { toJobDetail } from '../job-view';

/** Anyone can add jobs to the shared demo board, and each one uses AI quota. */
const MAX_DEMO_JOBS = 25;

@Injectable()
export class CreateJobUseCase {
  constructor(
    @Inject('IJobRepository') private readonly jobs: IJobRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IUserRepository') private readonly users: IUserRepository,
    private readonly requestAnalysis: RequestAnalysisUseCase,
  ) {}

  async execute(userId: string, input: CreateJobInput): Promise<JobDetail> {
    const user = await this.users.findById(userId);
    // An access token outlives its account by up to 15 minutes.
    if (!user) throw new AppUnauthorizedException(ErrorCode.UNAUTHORIZED, 'Please log in again');
    if (user.isDemo && (await this.jobs.list(userId, {})).length >= MAX_DEMO_JOBS) {
      throw new AppForbiddenException(
        'The demo board is full for now. Create a free account to add your own jobs.',
      );
    }
    const status = input.status ?? JobStatus.SAVED;
    const job = await this.jobs.create({
      userId,
      company: input.company,
      title: input.title,
      description: input.description,
      url: input.url ?? null,
      location: input.location ?? null,
      salary: input.salary ?? null,
      status,
      appliedAt: status === JobStatus.APPLIED ? new Date() : null,
    });
    if (!(await this.resumes.findActive(userId))) return toJobDetail(job);
    try {
      const analysis = await this.requestAnalysis.execute(userId, job.id);
      return toJobDetail({ ...job, analysis });
    } catch (error) {
      // The job is saved and can be analyzed tomorrow.
      if (error instanceof AppException && error.code === ErrorCode.AI_LIMIT_REACHED) {
        return toJobDetail(job);
      }
      throw error;
    }
  }
}
