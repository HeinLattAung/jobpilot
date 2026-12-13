import type { NewUser, User } from '../../src/core/domain/entities/user';
import { EmailTakenError } from '../../src/core/domain/errors/email-taken.error';
import type { IUserRepository } from '../../src/core/domain/repositories/user.repository';

export class InMemoryUserRepository implements IUserRepository {
  readonly users = new Map<string, User>();

  async findById(id: string): Promise<User | null> {
    return this.copy(this.users.get(id));
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.copy([...this.users.values()].find((u) => u.email === email));
  }

  async findDemo(): Promise<User | null> {
    return this.copy([...this.users.values()].find((u) => u.isDemo));
  }

  async create(user: NewUser & { isDemo?: boolean }): Promise<User> {
    if (await this.findByEmail(user.email)) throw new EmailTakenError();
    const created: User = {
      id: `user-${this.users.size + 1}`,
      refreshTokenHash: null,
      isDemo: false,
      createdAt: new Date(),
      ...user,
    };
    this.users.set(created.id, created);
    return { ...created };
  }

  async setRefreshTokenHash(userId: string, hash: string | null): Promise<void> {
    const user = this.users.get(userId);
    if (user) user.refreshTokenHash = hash;
  }

  async replaceRefreshTokenHash(userId: string, current: string, next: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user || user.refreshTokenHash !== current) return false;
    user.refreshTokenHash = next;
    return true;
  }

  private copy(user: User | undefined): User | null {
    return user ? { ...user } : null;
  }
}
