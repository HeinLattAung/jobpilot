import type { Session, SessionTokens } from '../../src/core/domain/entities/session';
import type { ISessionRepository } from '../../src/core/domain/repositories/session.repository';

export class InMemorySessionRepository implements ISessionRepository {
  readonly sessions = new Map<string, Session>();

  async findById(id: string): Promise<Session | null> {
    const session = this.sessions.get(id);
    return session ? { ...session } : null;
  }

  async create(session: Session): Promise<void> {
    this.sessions.set(session.id, { ...session });
  }

  async replaceTokens(id: string, currentHash: string, next: SessionTokens): Promise<boolean> {
    const session = this.sessions.get(id);
    if (!session || session.tokenHash !== currentHash) return false;
    Object.assign(session, next);
    return true;
  }

  async delete(id: string): Promise<void> {
    this.sessions.delete(id);
  }

  async deleteUnused(userId: string, before: Date): Promise<void> {
    for (const { id, userId: owner, rotatedAt } of [...this.sessions.values()]) {
      if (owner === userId && rotatedAt < before) this.sessions.delete(id);
    }
  }
}
