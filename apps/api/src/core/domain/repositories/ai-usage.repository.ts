/** Counts AI requests per user and day. `day` is midnight UTC. */
export interface IAiUsageRepository {
  /** Adds one request unless that would exceed the limit; returns whether it was added. */
  take(userId: string, day: Date, limit: number): Promise<boolean>;
  /** Takes back one request. */
  giveBack(userId: string, day: Date): Promise<void>;
  count(userId: string, day: Date): Promise<number>;
}
