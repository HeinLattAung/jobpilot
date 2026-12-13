import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../../common/config/env.validation';
import { AiError } from '../../domain/errors/ai.error';
import type { IAiAnalyzer } from '../../domain/ports/ai-analyzer.port';
import { GeminiAnalyzerAdapter } from './gemini-analyzer.adapter';
import { GroqAnalyzerAdapter } from './groq-analyzer.adapter';
import { LlmAnalyzer } from './llm-analyzer';

/** Lets the API run locally without an AI key; production requires one (see env.validation.ts). */
class MissingKeyAnalyzer extends LlmAnalyzer {
  readonly modelName = 'none';

  protected complete(): Promise<string> {
    throw new AiError('REJECTED', 'AI is not set up: add an API key to the API environment');
  }
}

export function createAnalyzer(config: ConfigService<Env, true>): IAiAnalyzer {
  const get = <K extends keyof Env>(key: K) => config.get(key, { infer: true });
  const provider = get('AI_PROVIDER');
  const apiKey = provider === 'groq' ? get('GROQ_API_KEY') : get('GEMINI_API_KEY');
  if (!apiKey) {
    new Logger('AiModule').warn(`No API key for "${provider}": analyses and letters will fail`);
    return new MissingKeyAnalyzer();
  }
  return provider === 'groq'
    ? new GroqAnalyzerAdapter(apiKey, get('GROQ_MODEL'))
    : new GeminiAnalyzerAdapter(apiKey, get('GEMINI_MODEL'));
}

@Module({
  providers: [{ provide: 'IAiAnalyzer', inject: [ConfigService], useFactory: createAnalyzer }],
  exports: ['IAiAnalyzer'],
})
export class AiModule {}
