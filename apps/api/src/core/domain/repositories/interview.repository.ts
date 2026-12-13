import type { AnswerFeedback } from '@jobpilot/shared';
import type { InterviewAnswer, InterviewQuestion, NewQuestion } from '../entities/interview';

/** Every method takes the user id, and behaves as "not found" for another user's job. */
export interface IInterviewRepository {
  /** In order, each with its answers. Empty when none were written yet. */
  list(userId: string, jobId: string): Promise<InterviewQuestion[]>;
  find(userId: string, jobId: string, questionId: string): Promise<InterviewQuestion | null>;
  /** Replaces all questions of the job, with their answers. */
  replace(jobId: string, questions: NewQuestion[]): Promise<InterviewQuestion[]>;
  /** Null when the question was replaced or deleted in the meantime. */
  addAnswer(
    questionId: string,
    text: string,
    feedback: AnswerFeedback,
  ): Promise<InterviewAnswer | null>;
}
