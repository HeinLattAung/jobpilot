import { Inject, Injectable } from '@nestjs/common';
import type { IUserRepository } from '../../../domain/repositories/user.repository';

/** Deletes the user with all their resumes, jobs and analyses. */
@Injectable()
export class DeleteAccountUseCase {
  constructor(@Inject('IUserRepository') private readonly users: IUserRepository) {}

  execute(userId: string): Promise<void> {
    return this.users.delete(userId);
  }
}
