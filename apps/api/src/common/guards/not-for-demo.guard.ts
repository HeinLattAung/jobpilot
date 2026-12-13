import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import type { IUserRepository } from '../../core/domain/repositories/user.repository';
import type { CurrentUser } from '../decorators/auth-user.decorator';
import { AppForbiddenException } from '../errors/app.exception';

/**
 * Blocks the shared demo account: it must not be renamed or deleted, its jobs must stay
 * for the next visitor, and a resume uploaded there would be visible to everyone.
 */
@Injectable()
export class NotForDemoGuard implements CanActivate {
  constructor(@Inject('IUserRepository') private readonly users: IUserRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user } = context.switchToHttp().getRequest<Request & { user: CurrentUser }>();
    if ((await this.users.findById(user.id))?.isDemo) {
      throw new AppForbiddenException(
        'The demo account is shared, so this is turned off. Create a free account to use it.',
      );
    }
    return true;
  }
}
