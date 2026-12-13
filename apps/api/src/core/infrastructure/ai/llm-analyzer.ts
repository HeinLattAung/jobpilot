import type { AnalysisResult } from '../../domain/entities/analysis';
import { AiError } from '../../domain/errors/ai.error';
import type { CoverLetterInput, IAiAnalyzer } from '../../domain/ports/ai-analyzer.port';
import { parseAnalysis } from './analysis.schema';
import { buildAnalysisPrompt, buildCoverLetterPrompt, buildJsonRepairPrompt } from './prompts';

/** SPEC US-6: a cover letter request must finish within 30 seconds. */
export const AI_TIMEOUT_MS = 30_000;

/** Prompts, validation and error handling shared by all providers; adapters only make the call. */
export abstract class LlmAnalyzer implements IAiAnalyzer {
  abstract readonly modelName: string;

  /** Sends one prompt and returns the answer, or throws the provider's own error. */
  protected abstract complete(prompt: string, format: 'json' | 'text'): Promise<string>;

  async analyze(resumeText: string, jobDescription: string): Promise<AnalysisResult> {
    const prompt = buildAnalysisPrompt(resumeText, jobDescription);
    try {
      return parseAnalysis(await this.ask(prompt, 'json'));
    } catch (error) {
      if (error instanceof AiError) throw error;
      const repair = buildJsonRepairPrompt(prompt, (error as Error).message);
      const answer = await this.ask(repair, 'json');
      try {
        return parseAnalysis(answer);
      } catch (cause) {
        throw new AiError('BAD_OUTPUT', 'The AI returned an unusable answer', { cause });
      }
    }
  }

  async coverLetter(input: CoverLetterInput): Promise<string> {
    const letter = (await this.ask(buildCoverLetterPrompt(input), 'text')).trim();
    if (!letter) throw new AiError('BAD_OUTPUT', 'The AI returned an empty letter');
    return letter;
  }

  private async ask(prompt: string, format: 'json' | 'text'): Promise<string> {
    try {
      return await this.complete(prompt, format);
    } catch (error) {
      throw error instanceof AiError ? error : toAiError(error);
    }
  }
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
  return new AiError('UNAVAILABLE', 'The AI service is not available right now', options);
}
