import type { Session, SessionTokens } from '../entities/session';

export interface ISessionRepository {
  findById(id: string): Promise<Session | null>;
  create(session: Session): Promise<void>;
  /**
   * Saves the new tokens only if the hash still equals `currentHash`, so simultaneous requests
   * cannot overwrite each other. Returns false if it changed or the session has ended.
   */
  replaceTokens(id: string, currentHash: string, next: SessionTokens): Promise<boolean>;
  delete(id: string): Promise<void>;
  /** Clears up the user's sessions that were not used since `before`. */
  deleteUnused(userId: string, before: Date): Promise<void>;
}
