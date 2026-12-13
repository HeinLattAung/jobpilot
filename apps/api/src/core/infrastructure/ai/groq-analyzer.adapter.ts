import Groq from 'groq-sdk';
import { AI_TIMEOUT_MS, LlmAnalyzer } from './llm-analyzer';

export class GroqAnalyzerAdapter extends LlmAnalyzer {
  private readonly groq: Groq;

  constructor(
    apiKey: string,
    readonly modelName: string,
  ) {
    super();
    // Retries belong to the queue, so one request never takes longer than the timeout.
    this.groq = new Groq({ apiKey, timeout: AI_TIMEOUT_MS, maxRetries: 0 });
  }

  protected async complete(prompt: string, format: 'json' | 'text'): Promise<string> {
    const response = await this.groq.chat.completions.create({
      model: this.modelName,
      messages: [{ role: 'user', content: prompt }],
      temperature: format === 'json' ? 0.2 : 0.7,
      response_format: { type: format === 'json' ? 'json_object' : 'text' },
    });
    return response.choices[0]?.message.content ?? '';
  }
}
