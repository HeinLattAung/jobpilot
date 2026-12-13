import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession, LoginInput } from '@jobpilot/shared';
import { AppUnauthorizedException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import type { IHasher } from '../../../domain/ports/hasher.port';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { SessionService } from '../services/session.service';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('IHasher') private readonly hasher: IHasher,
    private readonly sessions: SessionService,
  ) {}

  async execute({ email, password }: LoginInput): Promise<AuthSession> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      // Spend the same time as a real check, so response time does not reveal which emails exist.
      await this.hasher.hash(password);
    }
    if (!user || !(await this.hasher.compare(password, user.passwordHash))) {
      throw new AppUnauthorizedException(
        ErrorCode.INVALID_CREDENTIALS,
        'Email or password is incorrect',
      );
    }
    return this.sessions.start(user);
  }
}
