import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession } from '@jobpilot/shared';
import { AppNotFoundException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IDemoContent } from '../../../domain/ports/demo-content.port';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { SessionService } from '../services/session.service';

/** Visitors share one board. This clears up whatever earlier ones left behind. */
const RESET_AFTER_MS = 2 * 60 * 60_000;

@Injectable()
export class DemoLoginUseCase {
  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('IDemoContent') private readonly content: IDemoContent,
    private readonly sessions: SessionService,
  ) {}

  async execute(): Promise<AuthSession> {
    const user = await this.users.findDemo();
    if (!user) {
      throw new AppNotFoundException(ErrorCode.NOT_FOUND, 'The demo account is not set up');
    }
    await this.content.resetIfOlderThan(new Date(Date.now() - RESET_AFTER_MS));
    return this.sessions.start(user);
  }
}
