import { Inject, Injectable } from '@nestjs/common';
import type { UpdateProfileInput, UserProfile } from '@jobpilot/shared';
import { AppUnauthorizedException } from '../../../../common/errors/app.exception';
import type { IUserRepository } from '../../../domain/repositories/user.repository';
import { toUserProfile } from '../services/session.service';

@Injectable()
export class UpdateProfileUseCase {
  constructor(@Inject('IUserRepository') private readonly users: IUserRepository) {}

  async execute(userId: string, { name }: UpdateProfileInput): Promise<UserProfile> {
    const user = await this.users.updateName(userId, name);
    if (!user) throw new AppUnauthorizedException();
    return toUserProfile(user);
  }
}
