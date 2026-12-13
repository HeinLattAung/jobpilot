import type { ICalendarFeedRepository } from '../../src/core/domain/repositories/calendar-feed.repository';

export class InMemoryCalendarFeedRepository implements ICalendarFeedRepository {
  private readonly tokens = new Map<string, string | null>();

  async getToken(userId: string): Promise<string | null> {
    return this.tokens.get(userId) ?? null;
  }

  async setToken(userId: string, token: string | null): Promise<void> {
    this.tokens.set(userId, token);
  }

  async findUserId(token: string): Promise<string | null> {
    return [...this.tokens].find(([, saved]) => saved === token)?.[0] ?? null;
  }
}
