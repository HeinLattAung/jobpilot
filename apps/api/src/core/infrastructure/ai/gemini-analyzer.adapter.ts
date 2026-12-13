import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { AiError } from '../../domain/errors/ai.error';
import { AI_TIMEOUT_MS, LlmAnalyzer } from './llm-analyzer';

export class GeminiAnalyzerAdapter extends LlmAnalyzer {
  private readonly ai: GoogleGenAI;

  constructor(
    apiKey: string,
    readonly modelName: string,
  ) {
    super();
    this.ai = new GoogleGenAI({ apiKey });
  }

  protected async complete(prompt: string, format: 'json' | 'text'): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: this.modelName,
      contents: prompt,
      // No temperature: Google advises keeping the default for Gemini 3 models.
      config: {
        responseMimeType: format === 'json' ? 'application/json' : 'text/plain',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        // The abort signal also covers a server that stops answering halfway.
        abortSignal: AbortSignal.timeout(AI_TIMEOUT_MS),
      },
    });
    if (response.promptFeedback?.blockReason) {
      throw new AiError('REJECTED', 'The AI service refused this text');
    }
    return response.text ?? '';
  }
}
