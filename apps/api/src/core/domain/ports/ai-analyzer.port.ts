import type {
  AnswerFeedback,
  Length,
  QuestionKind,
  ResumeSuggestion,
  Tone,
} from '@jobpilot/shared';
import type { AnalysisResult } from '../entities/analysis';
import type { NewQuestion } from '../entities/interview';

export interface CoverLetterInput {
  resumeText: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  tone: Tone;
  length: Length;
  applicantName: string;
}

export interface JobInput {
  resumeText: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
}

export interface AnswerInput extends JobInput {
  kind: QuestionKind;
  question: string;
  answer: string;
  /** The latest earlier attempt, so that a better answer also gets a better score. */
  previous?: { answer: string; score: number };
}

/** All methods throw `AiError` when the provider fails or returns unusable output. */
export interface IAiAnalyzer {
  readonly modelName: string;
  analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult>;
  coverLetter(input: CoverLetterInput): Promise<string>;
  interviewQuestions(input: JobInput): Promise<NewQuestion[]>;
  /** Only suggestions that quote the resume and add no new facts. */
  improveResume(input: JobInput): Promise<ResumeSuggestion[]>;
  reviewAnswer(input: AnswerInput): Promise<AnswerFeedback>;
}
