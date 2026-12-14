import { setTimeout as sleep } from 'node:timers/promises';
import type { AnswerFeedback, EmailView, ResumeSuggestion } from '@jobpilot/shared';
import type { AnalysisResult } from '../../domain/entities/analysis';
import type { NewQuestion } from '../../domain/entities/interview';
import { keepHonest } from '../../domain/entities/resume-review';
import { AiError } from '../../domain/errors/ai.error';
import type {
  AnswerInput,
  CoverLetterInput,
  EmailRequest,
  IAiAnalyzer,
  JobInput,
} from '../../domain/ports/ai-analyzer.port';
import { parseAnalysis } from './analysis.schema';
import { parseEmail } from './email.schema';
import { parseFeedback, parseQuestions } from './interview.schema';
import { parseSuggestions } from './resume-review.schema';
import {
  buildAnalysisPrompt,
  buildCoverLetterPrompt,
  buildEmailPrompt,
  buildJsonRepairPrompt,
  buildQuestionsPrompt,
  buildResumePrompt,
  buildReviewPrompt,
} from './prompts';

/** SPEC US-6: a cover letter request must finish within 30 seconds. */
export const AI_TIMEOUT_MS = 30_000;

/** Free models often refuse a request for a moment, and accept the same one a second later. */
const RETRY_PAUSES_MS = [1_000, 2_500];
/** No retry after a slow failure, because someone is waiting for the answer. */
const RETRY_WINDOW_MS = 10_000;

/** Prompts, validation and error handling shared by all providers; adapters only make the call. */
export abstract class LlmAnalyzer implements IAiAnalyzer {
  abstract readonly modelName: string;

  /** Sends one prompt and returns the answer, or throws the provider's own error. */
  protected abstract complete(prompt: string, format: 'json' | 'text'): Promise<string>;

  analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult> {
    return this.askJson(buildAnalysisPrompt(resumeText, jobDescription), parseAnalysis);
  }

  interviewQuestions(input: JobInput): Promise<NewQuestion[]> {
    return this.askJson(buildQuestionsPrompt(input), parseQuestions);
  }

  improveResume(input: JobInput): Promise<ResumeSuggestion[]> {
    return this.askJson(buildResumePrompt(input), (text) => {
      const honest = keepHonest(parseSuggestions(text), input.resumeText);
      if (honest.length === 0) {
        throw new Error(
          'every "original" must be copied word for word from the RESUME, and its "improved" must keep all facts and add no tool, name or number that the same line does not have',
        );
      }
      return honest;
    });
  }

  reviewAnswer(input: AnswerInput): Promise<AnswerFeedback> {
    return this.askJson(buildReviewPrompt(input), parseFeedback);
  }

  email(input: EmailRequest): Promise<EmailView> {
    return this.askJson(buildEmailPrompt(input), parseEmail);
  }

  async coverLetter(input: CoverLetterInput): Promise<string> {
    const letter = (await this.ask(buildCoverLetterPrompt(input), 'text')).trim();
    if (!letter) throw new AiError('BAD_OUTPUT', 'The AI returned an empty letter');
    return letter;
  }

  /** Asks once more when the answer does not have the right shape. */
  private async askJson<T>(prompt: string, parse: (text: string) => T): Promise<T> {
    const first = await this.ask(prompt, 'json');
    let problem: string;
    try {
      return parse(first);
    } catch (error) {
      problem = (error as Error).message;
    }
    const second = await this.ask(buildJsonRepairPrompt(prompt, problem), 'json');
    try {
      return parse(second);
    } catch (cause) {
      throw new AiError('BAD_OUTPUT', 'The AI returned an unusable answer', { cause });
    }
  }

  private async ask(prompt: string, format: 'json' | 'text'): Promise<string> {
    const start = Date.now();
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.complete(prompt, format);
      } catch (error) {
        const pause = RETRY_PAUSES_MS[attempt];
        const retry = isOverloaded(error) && Date.now() - start < RETRY_WINDOW_MS;
        if (pause === undefined || !retry) {
          throw error instanceof AiError ? error : toAiError(error);
        }
        await sleep(pause);
      }
    }
  }
}

/** A 5xx from the provider. Timeouts have no status and are not repeated. */
function isOverloaded(error: unknown): boolean {
  const status = (error as { status?: unknown } | null)?.status;
  return typeof status === 'number' && status >= 500;
}

/** Both SDKs put the HTTP status on `status`; network errors and timeouts have none. */
export function toAiError(error: unknown): AiError {
  const status = (error as { status?: unknown } | null)?.status;
  const options = { cause: error };
  if (status === 429) {
    return new AiError('RATE_LIMITED', 'The AI service is busy, try again in a minute', options);
  }
  if (typeof status === 'number' && status >= 400 && status < 500 && status !== 408) {
    return new AiError('REJECTED', 'The AI service rejected the request', options);
  }
  return new AiError(
    'UNAVAILABLE',
    'The AI service is overloaded or offline, try again in a minute',
    options,
  );
}
