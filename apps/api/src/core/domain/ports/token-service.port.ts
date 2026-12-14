export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenOwner {
  userId: string;
  /** Missing for the shared demo account. */
  sessionId?: string;
}

export interface ITokenService {
  issue(userId: string, sessionId?: string): Promise<TokenPair>;
  /** Returns null when the token is invalid or expired. */
  verifyRefreshToken(token: string): Promise<RefreshTokenOwner | null>;
}
