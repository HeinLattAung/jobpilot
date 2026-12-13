import type { NewUser, RefreshTokenState, User } from '../entities/user';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findDemo(): Promise<User | null>;
  /** @throws EmailTakenError when the email is already registered. */
  create(user: NewUser): Promise<User>;
  updateName(userId: string, name: string): Promise<User | null>;
  delete(userId: string): Promise<void>;
  /** Starts a session, or ends it with `null`; the previous token stops working too. */
  setRefreshTokenHash(userId: string, hash: string | null): Promise<void>;
  /**
   * Saves the new state only if the hash still equals `currentHash`, so simultaneous requests
   * cannot overwrite each other. Returns false if it changed.
   */
  replaceRefreshToken(
    userId: string,
    currentHash: string,
    next: RefreshTokenState,
  ): Promise<boolean>;
}
