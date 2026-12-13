import { Inject, Injectable } from '@nestjs/common';
import type { UserProfile } from '@jobpilot/shared';
import { AppUnauthorizedException } from '../../../../common/errors/app.exception';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { toUserProfile } from '../services/session.service';

@Injectable()
export class GetMeUseCase {
  constructor(@Inject('IUserRepository') private readonly users: IUserRepository) {}

  async execute(userId: string): Promise<UserProfile> {
    const user = await this.users.findById(userId);
    // A valid token can outlive its account.
    if (!user) throw new AppUnauthorizedException();
    return toUserProfile(user);
  }
}
