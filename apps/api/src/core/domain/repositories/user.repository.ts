import type { NewUser, User } from '../entities/user';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findDemo(): Promise<User | null>;
  /** @throws EmailTakenError when the email is already registered. */
  create(user: NewUser): Promise<User>;
  updateName(userId: string, name: string): Promise<User | null>;
  delete(userId: string): Promise<void>;
}
