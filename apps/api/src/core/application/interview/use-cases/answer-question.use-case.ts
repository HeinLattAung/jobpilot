import { Inject, Injectable } from '@nestjs/common';
import type { InterviewAnswerInput, InterviewQuestionView } from '@jobpilot/shared';
import type { IAiAnalyzer } from '../../../domain/ports/ai-analyzer.port';
import type { IAnalysisRepository } from '../../../domain/repositories/analysis.repository';
import type { IInterviewRepository } from '../../../domain/repositories/interview.repository';
import type { IResumeRepository } from '../../../domain/repositories/resume.repository';
import { AiQuotaService } from '../../ai-quota/ai-quota.service';
import { jobNotFound } from '../../job/job-view';
import { questionNotFound, resumeNeeded, toQuestionView } from '../interview-view';

/** Reviews one practice answer and keeps it next to the earlier attempts. */
@Injectable()
export class AnswerQuestionUseCase {
  constructor(
    @Inject('IAnalysisRepository') private readonly jobs: IAnalysisRepository,
    @Inject('IInterviewRepository') private readonly interviews: IInterviewRepository,
    @Inject('IResumeRepository') private readonly resumes: IResumeRepository,
    @Inject('IAiAnalyzer') private readonly ai: IAiAnalyzer,
    private readonly quota: AiQuotaService,
  ) {}

  async execute(
    userId: string,
    jobId: string,
    questionId: string,
    { answer }: InterviewAnswerInput,
  ): Promise<InterviewQuestionView> {
    const job = await this.jobs.findJob(userId, jobId);
    if (!job) throw jobNotFound();
    const question = await this.interviews.find(userId, jobId, questionId);
    if (!question) throw questionNotFound();
    const resume = await this.resumes.findActive(userId);
    if (!resume) throw resumeNeeded();

    const [last] = question.answers;
    const feedback = await this.quota.run(userId, () =>
      this.ai.reviewAnswer({
        resumeText: resume.text,
        jobTitle: job.title,
        company: job.company,
        jobDescription: job.description,
        kind: question.kind,
        question: question.text,
        answer,
        previous: last && { answer: last.text, score: last.score },
      }),
    );
    const saved = await this.interviews.addAnswer(questionId, answer, feedback);
    if (!saved) throw questionNotFound();
    return toQuestionView({ ...question, answers: [saved, ...question.answers] });
  }
}
