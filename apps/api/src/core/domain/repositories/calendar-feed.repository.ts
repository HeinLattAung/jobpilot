export interface ICalendarFeedRepository {
  getToken(userId: string): Promise<string | null>;
  /** Null turns the link off. The old token stops working at once. */
  setToken(userId: string, token: string | null): Promise<void>;
  /** The user whose link has this token. */
  findUserId(token: string): Promise<string | null>;
}
