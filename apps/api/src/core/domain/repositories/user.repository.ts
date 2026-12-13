import type { NewUser, User } from '../entities/user';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findDemo(): Promise<User | null>;
  /** @throws EmailTakenError when the email is already registered. */
  create(user: NewUser): Promise<User>;
  setRefreshTokenHash(userId: string, hash: string | null): Promise<void>;
  /**
   * Swaps the hash only if it still equals `currentHash`, so one refresh token
   * cannot be used twice by simultaneous requests. Returns false if it changed.
   */
  replaceRefreshTokenHash(userId: string, currentHash: string, newHash: string): Promise<boolean>;
}
