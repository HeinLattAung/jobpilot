export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface ITokenService {
  issue(userId: string): Promise<TokenPair>;
  /** Returns the user id, or null when the token is invalid or expired. */
  verifyRefreshToken(token: string): Promise<string | null>;
}
