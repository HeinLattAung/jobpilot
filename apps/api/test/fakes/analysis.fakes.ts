import type {
  AnswerFeedback,
  CoverLetterOptions,
  EmailView,
  ResumeSuggestion,
} from '@jobpilot/shared';
import type { Analysis, AnalysisResult } from '../../src/core/domain/entities/analysis';
import type { NewQuestion } from '../../src/core/domain/entities/interview';
import type {
  AnswerInput,
  CoverLetterInput,
  EmailRequest,
  IAiAnalyzer,
} from '../../src/core/domain/ports/ai-analyzer.port';
import type { IAnalysisQueue } from '../../src/core/domain/ports/analysis-queue.port';
import type {
  IAnalysisRepository,
  JobForAnalysis,
} from '../../src/core/domain/repositories/analysis.repository';
import { FEEDBACK, QUESTIONS } from './interview.fakes';
import { SUGGESTIONS } from './resume-review.fakes';
import type { InMemoryJobRepository } from './in-memory-job.repository';

export const ANALYSIS_RESULT: AnalysisResult = {
  requiredSkills: ['React', 'Go'],
  niceToHave: ['Docker'],
  matchedSkills: ['React'],
  missingSkills: ['Go'],
  matchScore: 82,
  tips: ['Tip one', 'Tip two', 'Tip three'],
};

/** Returns ANALYSIS_RESULT, or throws the queued `errors` first. */
export class FakeAnalyzer implements IAiAnalyzer {
  readonly modelName = 'fake-model';
  errors: Error[] = [];
  analyzed: { resumeText: string; jobDescription: string }[] = [];
  letters: CoverLetterInput[] = [];
  emails: EmailRequest[] = [];
  reviewed: AnswerInput[] = [];

  async analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult> {
    const error = this.errors.shift();
    if (error) throw error;
    this.analyzed.push({ resumeText, jobDescription });
    return ANALYSIS_RESULT;
  }

  async coverLetter(input: CoverLetterInput): Promise<string> {
    const error = this.errors.shift();
    if (error) throw error;
    this.letters.push(input);
    return `Letter for ${input.company}`;
  }

  async email(input: EmailRequest): Promise<EmailView> {
    const error = this.errors.shift();
    if (error) throw error;
    this.emails.push(input);
    return { subject: `${input.kind} for ${input.company}`, body: 'Dear hiring team' };
  }

  async interviewQuestions(): Promise<NewQuestion[]> {
    const error = this.errors.shift();
    if (error) throw error;
    return QUESTIONS;
  }

  async improveResume(): Promise<ResumeSuggestion[]> {
    const error = this.errors.shift();
    if (error) throw error;
    return SUGGESTIONS;
  }

  async reviewAnswer(input: AnswerInput): Promise<AnswerFeedback> {
    const error = this.errors.shift();
    if (error) throw error;
    this.reviewed.push(input);
    return FEEDBACK;
  }
}

export class FakeQueue implements IAnalysisQueue {
  enqueued: string[] = [];
  error: Error | null = null;

  async enqueue(analysisId: string): Promise<void> {
    if (this.error) throw this.error;
    this.enqueued.push(analysisId);
  }
}

/** Stores analyses on the jobs of the in-memory job repository, like the real foreign key. */
export class InMemoryAnalysisRepository implements IAnalysisRepository {
  attempts = 0;

  constructor(private readonly jobs: InMemoryJobRepository) {}

  async findJob(userId: string, jobId: string): Promise<JobForAnalysis | null> {
    const job = await this.jobs.findById(userId, jobId);
    return job && { ...job, applicantName: 'Ada' };
  }

  async request(jobId: string): Promise<Analysis> {
    const job = this.jobs.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('job does not exist');
    job.analysis = {
      id: `analysis-${jobId}`,
      matchScore: null,
      requiredSkills: [],
      niceToHave: [],
      matchedSkills: [],
      missingSkills: [],
      tips: [],
      coverLetter: null,
      coverLetterTone: null,
      coverLetterLength: null,
      ...job.analysis,
      status: 'PENDING',
      error: null,
      updatedAt: new Date(),
    };
    return { ...job.analysis };
  }

  async start(analysisId: string): Promise<{ userId: string; jobDescription: string } | null> {
    const job = this.jobs.jobs.find((j) => j.analysis?.id === analysisId);
    if (!job) return null;
    this.attempts++;
    this.patch(analysisId, { status: 'PROCESSING' });
    return { userId: job.userId, jobDescription: job.description };
  }

  async complete(analysisId: string, result: AnalysisResult): Promise<void> {
    this.patch(analysisId, { ...result, status: 'DONE', error: null });
  }

  async fail(analysisId: string, message: string): Promise<void> {
    this.patch(analysisId, { status: 'FAILED', error: message });
  }

  async saveCoverLetter(id: string, coverLetter: string, options: CoverLetterOptions) {
    this.patch(id, {
      coverLetter,
      coverLetterTone: options.tone,
      coverLetterLength: options.length,
    });
  }

  private patch(analysisId: string, changes: Partial<Analysis>): void {
    const job = this.jobs.jobs.find((j) => j.analysis?.id === analysisId);
    if (job?.analysis) Object.assign(job.analysis, changes);
  }
}
