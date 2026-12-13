export type AiErrorReason = 'RATE_LIMITED' | 'UNAVAILABLE' | 'BAD_OUTPUT' | 'REJECTED';

/** An AI provider problem. The message is safe to show to the user. */
export class AiError extends Error {
  constructor(
    readonly reason: AiErrorReason,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'AiError';
  }

  /** REJECTED (bad key, blocked content) will fail the same way again; the rest may pass later. */
  get retryable(): boolean {
    return this.reason !== 'REJECTED';
  }
}
