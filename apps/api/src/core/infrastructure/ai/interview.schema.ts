import { QuestionKind, type AnswerFeedback } from '@jobpilot/shared';
import { z } from 'zod';
import type { NewQuestion } from '../../domain/entities/interview';
import { parseJson } from './parse-json';

const MIN_QUESTIONS = 5;
const MAX_QUESTIONS = 8;

const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .transform((value) => value.slice(0, max));

const questionsSchema = z.object({
  questions: z
    .array(z.object({ kind: z.enum(QuestionKind), text: text(400) }))
    .min(MIN_QUESTIONS)
    .transform((questions) => questions.slice(0, MAX_QUESTIONS)),
});

const feedbackSchema = z.object({
  score: z
    .union([z.number(), z.string().regex(/^\s*\d+(\.\d+)?\s*$/)])
    .transform((v) => Math.round(Math.min(10, Math.max(1, Number(v))))),
  strength: text(600),
  improve: text(600),
  example: text(2000),
});

export const parseQuestions = (answer: string): NewQuestion[] =>
  parseJson(answer, questionsSchema).questions;

export const parseFeedback = (answer: string): AnswerFeedback => parseJson(answer, feedbackSchema);
