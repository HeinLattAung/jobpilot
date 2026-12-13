import { z } from 'zod';
import type { QuestionKind } from '../enums';

export const ANSWER_LIMITS = { min: 20, max: 3000 } as const;

export const interviewAnswerSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(ANSWER_LIMITS.min, `Write at least ${ANSWER_LIMITS.min} characters`)
    .max(ANSWER_LIMITS.max, `Keep your answer under ${ANSWER_LIMITS.max} characters`),
});
export type InterviewAnswerInput = z.infer<typeof interviewAnswerSchema>;

export interface AnswerFeedback {
  /** Integer 1-10. */
  score: number;
  /** What was good about the answer. */
  strength: string;
  /** What to change. */
  improve: string;
  /** The same answer, told better with true facts only. */
  example: string;
}

export interface InterviewAnswerView extends AnswerFeedback {
  id: string;
  answer: string;
  createdAt: string;
}

export interface InterviewQuestionView {
  id: string;
  kind: QuestionKind;
  question: string;
  /** Newest first. */
  answers: InterviewAnswerView[];
}

/** AI requests of the current user today (UTC). */
export interface AiUsageView {
  used: number;
  limit: number;
}
