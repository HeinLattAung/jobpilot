/** One logged-in device or browser. */
export interface Session {
  id: string;
  userId: string;
  /** SHA-256 of the refresh token that works now. */
  tokenHash: string;
  /** The token swapped out last. It is accepted for a short time after `rotatedAt`. */
  previousTokenHash: string | null;
  /** When the token was last swapped, or the login when it never was. */
  rotatedAt: Date;
}

export type SessionTokens = Pick<Session, 'tokenHash' | 'previousTokenHash' | 'rotatedAt'>;
