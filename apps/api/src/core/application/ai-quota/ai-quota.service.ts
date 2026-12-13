import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AiUsageView } from '@jobpilot/shared';
import { AppException, AppUnauthorizedException } from '../../../common/errors/app.exception';
import { ErrorCode } from '../../../common/errors/error-codes';
import type { Env } from '../../../common/config/env.validation';
import { AiError } from '../../domain/errors/ai.error';
import type { IAiUsageRepository } from '../../domain/repositories/ai-usage.repository';
import type { IUserRepository } from '../../domain/repositories/user.repository';

/** Gives every user a number of AI requests per day, because all share one free AI plan. */
@Injectable()
export class AiQuotaService {
  private readonly logger = new Logger(AiQuotaService.name);

  constructor(
    @Inject('IAiUsageRepository') private readonly usage: IAiUsageRepository,
    @Inject('IUserRepository') private readonly users: IUserRepository,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async get(userId: string): Promise<AiUsageView> {
    const [limit, used] = await Promise.all([
      this.limitOf(userId),
      this.usage.count(userId, today()),
    ]);
    return { used, limit };
  }

  /** Counts one request. Throws AI_LIMIT_REACHED when today's limit is used up. */
  async spend(userId: string): Promise<void> {
    const limit = await this.limitOf(userId);
    if (await this.usage.take(userId, today(), limit)) return;
    throw new AppException(
      ErrorCode.AI_LIMIT_REACHED,
      `You have used all ${limit} AI requests for today. They are renewed at midnight UTC.`,
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  /** For a request that failed, so the user does not pay for it. */
  refund(userId: string): Promise<void> {
    return this.usage.giveBack(userId, today());
  }

  /** Counts and runs one AI call, and turns an AI failure into an API error. */
  async run<T>(userId: string, call: () => Promise<T>): Promise<T> {
    await this.spend(userId);
    try {
      return await call();
    } catch (error) {
      await this.refund(userId);
      if (!(error instanceof AiError)) throw error;
      this.logger.error('AI call failed', error.cause ?? error);
      throw error.reason === 'RATE_LIMITED'
        ? new AppException(ErrorCode.RATE_LIMITED, error.message, HttpStatus.TOO_MANY_REQUESTS)
        : new AppException(ErrorCode.AI_UNAVAILABLE, error.message, HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  private async limitOf(userId: string): Promise<number> {
    const user = await this.users.findById(userId);
    // An access token outlives its account by up to 15 minutes.
    if (!user) throw new AppUnauthorizedException(ErrorCode.UNAUTHORIZED, 'Please log in again');
    return this.config.get(user.isDemo ? 'AI_DEMO_DAILY_LIMIT' : 'AI_DAILY_LIMIT', { infer: true });
  }
}

function today(): Date {
  return new Date(new Date().toISOString().slice(0, 10));
}
