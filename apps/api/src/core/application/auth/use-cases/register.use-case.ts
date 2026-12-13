import { Inject, Injectable } from '@nestjs/common';
import type { AuthSession, RegisterInput } from '@jobpilot/shared';
import { AppConflictException } from '../../../../common/errors/app.exception';
import { ErrorCode } from '../../../../common/errors/error-codes';
import { EmailTakenError } from '../../../domain/errors/email-taken.error';
import type { IHasher } from '../../../domain/ports/hasher.port';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { SessionService } from '../services/session.service';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository') private readonly users: IUserRepository,
    @Inject('IHasher') private readonly hasher: IHasher,
    private readonly sessions: SessionService,
  ) {}

  async execute({ name, email, password }: RegisterInput): Promise<AuthSession> {
    const passwordHash = await this.hasher.hash(password);
    try {
      const user = await this.users.create({ name, email, passwordHash });
      return await this.sessions.start(user);
    } catch (error) {
      if (error instanceof EmailTakenError) {
        throw new AppConflictException(ErrorCode.EMAIL_TAKEN, error.message);
      }
      throw error;
    }
  }
}
