import { Injectable } from '@nestjs/common';
import type { AuthSession } from '@jobpilot/shared';
import { AppUnauthorizedException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import { SessionService } from '../services/session.service';

@Injectable()
export class RefreshUseCase {
  constructor(private readonly sessions: SessionService) {}

  async execute(refreshToken: string): Promise<AuthSession> {
    const session = await this.sessions.rotate(refreshToken);
    if (!session) {
      throw new AppUnauthorizedException(
        ErrorCode.UNAUTHORIZED,
        'Session expired, please log in again',
      );
    }
    return session;
  }
}
