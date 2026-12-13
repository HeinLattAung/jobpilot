import { Inject, Injectable } from '@nestjs/common';
import type { InterviewQuestionView } from '@jobpilot/shared';
import type { IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IInterviewRepository } from '../../../domain/repositories/interview.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { AiQuotaService } from '../../ai-quota/ai-quota.service';
import { jobNotFound } from '../../job/job-view';
import { resumeNeeded, toQuestionView } from '../interview-view';

/** Writes questions from the job and the active resume, replacing the job's earlier practice. */
@Injectable()
export class WriteQuestionsUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IInterviewRepository') private readonly interviews: IInterviewRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
    private readonly quota: AiQuotaService,
  ) {}

  async execute(userId: string, jobId: string): Promise<InterviewQuestionView[]> {
    const job = await this.jobs.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    const resume = await this.resumes.findActive(userId);
    if (!resume) throw resumeNeeded();

    const questions = await this.quota.run(userId, () =>
      this.ai.interviewQuestions({
        resumeText: resume.text,
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.description,
      }),
    );
    return (await this.interviews.replace(jobId, questions)).map(toQuestionView);
  }
}
