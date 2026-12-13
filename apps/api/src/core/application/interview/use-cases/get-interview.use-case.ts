import { Inject, Injectable } from '@nestjs/common';
import type { InterviewQuestionView } from '@jobpilot/shared';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IInterviewRepository } from '../../../domain/repositories/interview.repository';
import { jobNotFound } from '../../job/job-view';
import { toQuestionView } from '../interview-view';

@Injectable()
export class GetInterviewUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IInterviewRepository') private readonly interviews: IInterviewRepository,
  ) {}

  async execute(userId: string, jobId: string): Promise<InterviewQuestionView[]> {
    const [job, questions] = await Promise.all([
      this.jobs.findJob(userId, jobId),
      this.interviews.list(userId, jobId),
    ]);
    if (!job) throw jobNotFound();
    return questions.map(toQuestionView);
  }
}
