import type { AnswerFeedback, QuestionKind } from '@jobpilot/shared';

export interface NewQuestion {
  kind: QuestionKind;
  text: string;
}

export interface InterviewAnswer extends AnswerFeedback {
  id: string;
  text: string;
  createdAt: Date;
}

export interface InterviewQuestion extends NewQuestion {
  id: string;
  /** Newest first. */
  answers: InterviewAnswer[];
}
