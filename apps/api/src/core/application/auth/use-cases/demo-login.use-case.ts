import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession } from '@jobpilot/shared';
import { AppNotFoundException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { SessionService } from '../services/session.service';

@Injectable()
export class DemoLoginUseCase {
  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    private readonly sessions: SessionService,
  ) {}

  async execute(): Promise<AuthSession> {
    const user = await this.users.findDemo();
    if (!user) {
      throw new AppNotFoundException(ErrorCode.NOT_FOUND, 'The demo account is not set up');
    }
    return this.sessions.start(user);
  }
}
