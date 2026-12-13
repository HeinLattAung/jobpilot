import type { InterviewQuestionView } from '@jobpilot/shared';
import { AppBadRequestException, AppNotFoundException } from '../../../common/errors/app.exception';
import { ErrorCode } from '../../../common/errors/error-codes';
import type { InterviewQuestion } from '../../domain/entities/interview';

export function toQuestionView(question: InterviewQuestion): InterviewQuestionView {
  return {
    id: question.id,
    kind: question.kind,
    question: question.text,
    answers: question.answers.map(({ id, text, score, strength, improve, example, createdAt }) => ({
      id,
      answer: text,
      score,
      strength,
      improve,
      example,
      createdAt: createdAt.toISOString(),
    })),
  };
}

export const questionNotFound = () =>
  new AppNotFoundException(ErrorCode.NOT_FOUND, 'This question does not exist any more');

export const resumeNeeded = () =>
  new AppBadRequestException(
    ErrorCode.NO_ACTIVE_RESUME,
    'Upload your resume to practice for an interview',
  );
