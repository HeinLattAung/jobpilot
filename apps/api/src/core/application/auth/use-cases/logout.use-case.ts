import { Inject, Injectable } from '@nestjs/common';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

@Injectable()
export class LogoutUseCase {
  constructor(@Inject('IUserRepository') private readonly users: IUserRepository) {}

  async execute(userId: string): Promise<void> {
    await this.users.setRefreshTokenHash(userId, null);
  }
}
